import { NextResponse } from 'next/server'
import { getMongoClient } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

// GET: Fetch all sales for a user
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    const db = await getMongoClient()
    if (!db) {
      return NextResponse.json(
        { error: 'Database connection failed' },
        { status: 500 }
      )
    }

    const sales = await db.collection('sales')
      .find({ userId })
      .sort({ date: -1 })
      .toArray()

    // Calculate total
    const total = sales.reduce((sum, sale: any) => sum + (sale.amount || 0), 0)

    return NextResponse.json({
      success: true,
      sales,
      total
    })

  } catch (error) {
    console.error('Get sales error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch sales' },
      { status: 500 }
    )
  }
}

// POST: Create new sale
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { userId, crop, quantity, amount, buyer, date } = body

    if (!userId || !crop || amount === undefined) {
      return NextResponse.json(
        { error: 'User ID, crop, and amount are required' },
        { status: 400 }
      )
    }

    const db = await getMongoClient()
    if (!db) {
      return NextResponse.json(
        { error: 'Database connection failed' },
        { status: 500 }
      )
    }

    const sale = {
      userId,
      crop,
      quantity: quantity || '',
      amount: parseFloat(amount),
      buyer: buyer || '',
      date: date || new Date().toISOString(),
      createdAt: new Date().toISOString()
    }

    const result = await db.collection('sales').insertOne(sale)

    return NextResponse.json({
      success: true,
      sale: { ...sale, _id: result.insertedId }
    })

  } catch (error) {
    console.error('Create sale error:', error)
    return NextResponse.json(
      { error: 'Failed to create sale' },
      { status: 500 }
    )
  }
}

// PUT: Update sale
export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { saleId, crop, quantity, amount, buyer, date } = body

    if (!saleId) {
      return NextResponse.json(
        { error: 'Sale ID is required' },
        { status: 400 }
      )
    }

    const db = await getMongoClient()
    if (!db) {
      return NextResponse.json(
        { error: 'Database connection failed' },
        { status: 500 }
      )
    }

    const updateData: any = {
      updatedAt: new Date().toISOString()
    }

    if (crop) updateData.crop = crop
    if (quantity !== undefined) updateData.quantity = quantity
    if (amount !== undefined) updateData.amount = parseFloat(amount)
    if (buyer !== undefined) updateData.buyer = buyer
    if (date !== undefined) updateData.date = date

    const result = await db.collection('sales').updateOne(
      { _id: new ObjectId(saleId) },
      { $set: updateData }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: 'Sale not found' },
        { status: 404 }
      )
    }

    const updated = await db.collection('sales').findOne({
      _id: new ObjectId(saleId)
    })

    return NextResponse.json({
      success: true,
      sale: updated
    })

  } catch (error) {
    console.error('Update sale error:', error)
    return NextResponse.json(
      { error: 'Failed to update sale' },
      { status: 500 }
    )
  }
}

// DELETE: Delete sale
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const saleId = searchParams.get('saleId')

    if (!saleId) {
      return NextResponse.json(
        { error: 'Sale ID is required' },
        { status: 400 }
      )
    }

    const db = await getMongoClient()
    if (!db) {
      return NextResponse.json(
        { error: 'Database connection failed' },
        { status: 500 }
      )
    }

    const result = await db.collection('sales').deleteOne({
      _id: new ObjectId(saleId)
    })

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: 'Sale not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Sale deleted successfully'
    })

  } catch (error) {
    console.error('Delete sale error:', error)
    return NextResponse.json(
      { error: 'Failed to delete sale' },
      { status: 500 }
    )
  }
}
