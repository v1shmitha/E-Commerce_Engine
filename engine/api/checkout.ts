"use server"

import { prisma } from "@/engine/lib/prisma"
import { sendOrderConfirmationEmail, sendAdminNewOrderEmail } from "@/engine/lib/email"
import { validateCoupon } from "@/engine/api/coupons"

function generateOrderNumber(): string {
  const date = new Date()
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, "")
  const random = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, "0")
  return `ORD-${dateStr}-${random}`
}

/**
 * Re-validates a coupon server-side at order creation time — never trusts a
 * discount amount computed earlier on the client, so a stale/expired/tampered
 * code can't slip through between the checkout preview and the final submit.
 */
async function resolveDiscount(couponCode: string | null | undefined, subtotal: number) {
  if (!couponCode) {
    return { discount: 0, couponId: null as string | null, code: null as string | null, error: null as string | null }
  }

  const result = await validateCoupon(couponCode, subtotal)
  if (!result.valid) {
    return { discount: 0, couponId: null, code: null, error: result.error }
  }

  return { discount: result.discountAmount, couponId: result.coupon.id, code: result.coupon.code, error: null }
}

export async function createCheckoutOrder({
  customerId,
  items,
  shippingAddress,
  existingAddressId,
  subtotal,
  shippingFee,
  couponCode,
}: {
  customerId: string
  items: { variantId: string; quantity: number; unitPrice: number }[]
  shippingAddress: {
    fullName: string
    phone: string
    addressLine1: string
    addressLine2?: string | null
    city: string
    district: string
    province: string
    postalCode?: string | null
  }
  existingAddressId?: string | null
  subtotal: number
  shippingFee: number
  couponCode?: string | null
}) {
  try {
    const { discount, couponId, code, error: couponError } = await resolveDiscount(couponCode, subtotal)
    if (couponError) {
      return { orderId: null, payhereOrderId: null, total: null, error: couponError }
    }
    const total = Math.max(0, subtotal + shippingFee - discount)

    // Use existing address or create a new one
    let addressId: string

    if (existingAddressId) {
      addressId = existingAddressId
    } else {
      const address = await prisma.address.create({
        data: {
          customerId,
          fullName: shippingAddress.fullName,
          phone: shippingAddress.phone,
          addressLine1: shippingAddress.addressLine1,
          addressLine2: shippingAddress.addressLine2 || undefined,
          city: shippingAddress.city,
          district: shippingAddress.district,
          province: shippingAddress.province,
          postalCode: shippingAddress.postalCode || undefined,
        },
      })
      addressId = address.id
    }

    const orderNumber = generateOrderNumber()
    const payhereOrderId = `${orderNumber}-${Date.now()}`

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          orderNumber,
          customerId,
          shippingAddressId: addressId,
          status: "PENDING",
          paymentStatus: "PENDING",
          subtotal,
          shippingFee,
          discount,
          couponCode: code,
          total,
          items: {
            create: items.map((item) => ({
              variantId: item.variantId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              totalPrice: item.unitPrice * item.quantity,
            })),
          },
        },
      })

      await tx.payment.create({
        data: {
          orderId: created.id,
          payhereOrderId,
          amount: total,
          currency: "LKR",
          status: "PENDING",
        },
      })

      if (couponId) {
        await tx.coupon.update({
          where: { id: couponId },
          data: { usedCount: { increment: 1 } },
        })
      }

      return created
    })

    return { orderId: order.id, payhereOrderId, total, error: null }
  } catch (err) {
    console.error("Checkout order creation failed:", err)
    return { orderId: null, payhereOrderId: null, total: null, error: "Failed to create order" }
  }
}

/**
 * Cash on Delivery — unlike the card flow, there's no payment gateway
 * webhook to confirm the order later, so this creates the order, decrements
 * stock, and sends both confirmation emails synchronously, all at once.
 */
export async function createCodOrder({
  customerId,
  items,
  shippingAddress,
  existingAddressId,
  subtotal,
  shippingFee,
  couponCode,
}: {
  customerId: string
  items: { variantId: string; quantity: number; unitPrice: number }[]
  shippingAddress: {
    fullName: string
    phone: string
    addressLine1: string
    addressLine2?: string | null
    city: string
    district: string
    province: string
    postalCode?: string | null
  }
  existingAddressId?: string | null
  subtotal: number
  shippingFee: number
  couponCode?: string | null
}) {
  try {
    const { discount, couponId, code, error: couponError } = await resolveDiscount(couponCode, subtotal)
    if (couponError) {
      return { orderId: null, error: couponError }
    }
    const total = Math.max(0, subtotal + shippingFee - discount)

    let addressId: string

    if (existingAddressId) {
      addressId = existingAddressId
    } else {
      const address = await prisma.address.create({
        data: {
          customerId,
          fullName: shippingAddress.fullName,
          phone: shippingAddress.phone,
          addressLine1: shippingAddress.addressLine1,
          addressLine2: shippingAddress.addressLine2 || undefined,
          city: shippingAddress.city,
          district: shippingAddress.district,
          province: shippingAddress.province,
          postalCode: shippingAddress.postalCode || undefined,
        },
      })
      addressId = address.id
    }

    const orderNumber = generateOrderNumber()

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          orderNumber,
          customerId,
          shippingAddressId: addressId,
          status: "PROCESSING",
          paymentStatus: "PENDING",
          paymentMethod: "COD",
          subtotal,
          shippingFee,
          discount,
          couponCode: code,
          total,
          items: {
            create: items.map((item) => ({
              variantId: item.variantId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              totalPrice: item.unitPrice * item.quantity,
            })),
          },
        },
      })

      if (couponId) {
        await tx.coupon.update({
          where: { id: couponId },
          data: { usedCount: { increment: 1 } },
        })
      }

      return created
    })

    // COD has no payment webhook to decrement stock later, so it happens
    // here at order creation instead.
    for (const item of items) {
      await prisma.productVariant.update({
        where: { id: item.variantId },
        data: { stock: { decrement: item.quantity } },
      })
    }

    const fullOrder = await prisma.order.findUnique({
      where: { id: order.id },
      include: {
        customer: true,
        shippingAddress: true,
        items: {
          include: {
            variant: { include: { product: true } },
          },
        },
      },
    })

    if (fullOrder) {
      const emailItems = fullOrder.items.map((item) => {
        const attrs = item.variant.attributes as Record<string, string>
        return {
          productName: item.variant.product.name,
          size: attrs.size ?? "",
          colour: attrs.colour ?? "",
          quantity: item.quantity,
          unitPrice: Number(item.unitPrice),
          totalPrice: Number(item.totalPrice),
        }
      })
      const emailShippingAddress = {
        fullName: fullOrder.shippingAddress.fullName,
        addressLine1: fullOrder.shippingAddress.addressLine1,
        addressLine2: fullOrder.shippingAddress.addressLine2,
        city: fullOrder.shippingAddress.city,
        district: fullOrder.shippingAddress.district,
        phone: fullOrder.shippingAddress.phone,
      }

      await sendOrderConfirmationEmail({
        to: fullOrder.customer.email,
        orderNumber: fullOrder.orderNumber,
        customerName: `${fullOrder.customer.firstName} ${fullOrder.customer.lastName}`,
        items: emailItems,
        subtotal: Number(fullOrder.subtotal),
        shippingFee: Number(fullOrder.shippingFee),
        total: Number(fullOrder.total),
        shippingAddress: emailShippingAddress,
      })

      await sendAdminNewOrderEmail({
        orderId: fullOrder.id,
        orderNumber: fullOrder.orderNumber,
        customerName: `${fullOrder.customer.firstName} ${fullOrder.customer.lastName}`,
        customerEmail: fullOrder.customer.email,
        customerPhone: fullOrder.customer.phone ?? fullOrder.shippingAddress.phone,
        paymentMethod: "COD",
        items: emailItems,
        total: Number(fullOrder.total),
        shippingAddress: emailShippingAddress,
      })
    }

    return { orderId: order.id, error: null }
  } catch (err) {
    console.error("COD order creation failed:", err)
    return { orderId: null, error: "Failed to create order" }
  }
}