import { NextResponse } from 'next/server'
import { getMongoClient } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

// GET: Fetch crop planning history for a user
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

    const history = await db.collection('history')
      .find({ userId })
      .sort({ addedAt: -1 })
      .toArray()

    return NextResponse.json({
      success: true,
      history
    })

  } catch (error) {
    console.error('Get history error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch history' },
      { status: 500 }
    )
  }
}

// POST: Create new crop plan entry
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { userId, key, name, seeds, locations } = body

    if (!userId || !key || !name) {
      return NextResponse.json(
        { error: 'User ID, key, and name are required' },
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

    const planEntry = {
      userId,
      key,
      name,
      seeds: seeds || [],
      locations: locations || [],
      addedAt: new Date().toISOString(),
      createdAt: new Date().toISOString()
    }

    const result = await db.collection('history').insertOne(planEntry)

    return NextResponse.json({
      success: true,
      entry: { ...planEntry, _id: result.insertedId }
    })

  } catch (error) {
    console.error('Create history error:', error)
    return NextResponse.json(
      { error: 'Failed to create history entry' },
      { status: 500 }
    )
  }
}

// PUT: Update crop plan entry
export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { historyId, userId, key, name, seeds, locations } = body

    // Support updating by either historyId or userId+key combination
    if (!historyId && (!userId || !key)) {
      return NextResponse.json(
        { error: 'History ID or (User ID + Key) are required' },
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

    if (name) updateData.name = name
    if (seeds !== undefined) updateData.seeds = seeds
    if (locations !== undefined) updateData.locations = locations

    // Build query
    const query = historyId 
      ? { _id: new ObjectId(historyId) }
      : { userId, key }

    const result = await db.collection('history').updateOne(
      query,
      { $set: updateData }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: 'History entry not found' },
        { status: 404 }
      )
    }

    const updated = await db.collection('history').findOne(query)

    return NextResponse.json({
      success: true,
      entry: updated
    })

  } catch (error) {
    console.error('Update history error:', error)
    return NextResponse.json(
      { error: 'Failed to update history entry' },
      { status: 500 }
    )
  }
}

// DELETE: Delete crop plan entry
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const historyId = searchParams.get('historyId')
    const userId = searchParams.get('userId')
    const key = searchParams.get('key')

    // Support deleting by either historyId or userId+key combination
    if (!historyId && (!userId || !key)) {
      return NextResponse.json(
        { error: 'History ID or (User ID + Key) are required' },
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

    // Build query
    const query = historyId 
      ? { _id: new ObjectId(historyId) }
      : { userId, key }

    const result = await db.collection('history').deleteOne(query)

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: 'History entry not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'History entry deleted successfully'
    })

  } catch (error) {
    console.error('Delete history error:', error)
    return NextResponse.json(
      { error: 'Failed to delete history entry' },
      { status: 500 }
    )
  }
}
