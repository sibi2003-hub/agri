import { NextResponse } from 'next/server'
import { getMongoClient } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

// GET: Fetch all income records for a user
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

    const income = await db.collection('income')
      .find({ userId })
      .sort({ date: -1 })
      .toArray()

    // Calculate total
    const total = income.reduce((sum, inc: any) => sum + (inc.amount || 0), 0)

    return NextResponse.json({
      success: true,
      income,
      total
    })

  } catch (error) {
    console.error('Get income error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch income' },
      { status: 500 }
    )
  }
}

// POST: Create new income record
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { userId, source, amount, description, date } = body

    if (!userId || !source || amount === undefined) {
      return NextResponse.json(
        { error: 'User ID, source, and amount are required' },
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

    const incomeRecord = {
      userId,
      source,
      amount: parseFloat(amount),
      description: description || '',
      date: date || new Date().toISOString(),
      createdAt: new Date().toISOString()
    }

    const result = await db.collection('income').insertOne(incomeRecord)

    return NextResponse.json({
      success: true,
      income: { ...incomeRecord, _id: result.insertedId }
    })

  } catch (error) {
    console.error('Create income error:', error)
    return NextResponse.json(
      { error: 'Failed to create income record' },
      { status: 500 }
    )
  }
}

// PUT: Update income record
export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { incomeId, source, amount, description, date } = body

    if (!incomeId) {
      return NextResponse.json(
        { error: 'Income ID is required' },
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

    if (source) updateData.source = source
    if (amount !== undefined) updateData.amount = parseFloat(amount)
    if (description !== undefined) updateData.description = description
    if (date !== undefined) updateData.date = date

    const result = await db.collection('income').updateOne(
      { _id: new ObjectId(incomeId) },
      { $set: updateData }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: 'Income record not found' },
        { status: 404 }
      )
    }

    const updated = await db.collection('income').findOne({
      _id: new ObjectId(incomeId)
    })

    return NextResponse.json({
      success: true,
      income: updated
    })

  } catch (error) {
    console.error('Update income error:', error)
    return NextResponse.json(
      { error: 'Failed to update income record' },
      { status: 500 }
    )
  }
}

// DELETE: Delete income record
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const incomeId = searchParams.get('incomeId')

    if (!incomeId) {
      return NextResponse.json(
        { error: 'Income ID is required' },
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

    const result = await db.collection('income').deleteOne({
      _id: new ObjectId(incomeId)
    })

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: 'Income record not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Income record deleted successfully'
    })

  } catch (error) {
    console.error('Delete income error:', error)
    return NextResponse.json(
      { error: 'Failed to delete income record' },
      { status: 500 }
    )
  }
}
