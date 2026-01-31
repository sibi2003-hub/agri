import { NextResponse } from 'next/server'
import { getMongoClient } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

// GET: Fetch all expenditures for a user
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

    const expenditures = await db.collection('expenditures')
      .find({ userId })
      .sort({ date: -1 })
      .toArray()

    // Calculate total
    const total = expenditures.reduce((sum, exp: any) => sum + (exp.amount || 0), 0)

    return NextResponse.json({
      success: true,
      expenditures,
      total
    })

  } catch (error) {
    console.error('Get expenditures error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch expenditures' },
      { status: 500 }
    )
  }
}

// POST: Create new expenditure
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { userId, category, amount, description, date } = body

    if (!userId || !category || amount === undefined) {
      return NextResponse.json(
        { error: 'User ID, category, and amount are required' },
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

    const expenditure = {
      userId,
      category,
      amount: parseFloat(amount),
      description: description || '',
      date: date || new Date().toISOString(),
      createdAt: new Date().toISOString()
    }

    const result = await db.collection('expenditures').insertOne(expenditure)

    return NextResponse.json({
      success: true,
      expenditure: { ...expenditure, _id: result.insertedId }
    })

  } catch (error) {
    console.error('Create expenditure error:', error)
    return NextResponse.json(
      { error: 'Failed to create expenditure' },
      { status: 500 }
    )
  }
}

// PUT: Update expenditure
export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { expenditureId, category, amount, description, date } = body

    if (!expenditureId) {
      return NextResponse.json(
        { error: 'Expenditure ID is required' },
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

    if (category) updateData.category = category
    if (amount !== undefined) updateData.amount = parseFloat(amount)
    if (description !== undefined) updateData.description = description
    if (date !== undefined) updateData.date = date

    const result = await db.collection('expenditures').updateOne(
      { _id: new ObjectId(expenditureId) },
      { $set: updateData }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: 'Expenditure not found' },
        { status: 404 }
      )
    }

    const updated = await db.collection('expenditures').findOne({
      _id: new ObjectId(expenditureId)
    })

    return NextResponse.json({
      success: true,
      expenditure: updated
    })

  } catch (error) {
    console.error('Update expenditure error:', error)
    return NextResponse.json(
      { error: 'Failed to update expenditure' },
      { status: 500 }
    )
  }
}

// DELETE: Delete expenditure
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const expenditureId = searchParams.get('expenditureId')

    if (!expenditureId) {
      return NextResponse.json(
        { error: 'Expenditure ID is required' },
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

    const result = await db.collection('expenditures').deleteOne({
      _id: new ObjectId(expenditureId)
    })

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: 'Expenditure not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Expenditure deleted successfully'
    })

  } catch (error) {
    console.error('Delete expenditure error:', error)
    return NextResponse.json(
      { error: 'Failed to delete expenditure' },
      { status: 500 }
    )
  }
}
