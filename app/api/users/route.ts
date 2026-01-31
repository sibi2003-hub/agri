import { NextResponse } from 'next/server'
import { getMongoClient } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

// GET: Fetch user profile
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

    const user = await db.collection('users').findOne({
      _id: new ObjectId(userId)
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Return user data without password
    const { password: _, ...userWithoutPassword } = user

    return NextResponse.json({
      success: true,
      user: {
        ...userWithoutPassword,
        _id: user._id?.toString()
      }
    })

  } catch (error) {
    console.error('Get user error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch user' },
      { status: 500 }
    )
  }
}

// PUT: Update user profile
export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { userId, name, gmail, location, password } = body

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

    // Build update object
    const updateData: any = {
      updatedAt: new Date().toISOString()
    }

    if (name) updateData.name = name
    if (gmail) updateData.gmail = gmail.toLowerCase().trim()
    if (location) updateData.location = location
    if (password) updateData.password = password

    // If email is being updated, check if it's already taken
    if (gmail) {
      const existingUser = await db.collection('users').findOne({
        gmail: gmail.toLowerCase().trim(),
        _id: { $ne: new ObjectId(userId) }
      })

      if (existingUser) {
        return NextResponse.json(
          { error: 'Email is already in use' },
          { status: 409 }
        )
      }
    }

    const result = await db.collection('users').updateOne(
      { _id: new ObjectId(userId) },
      { $set: updateData }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Fetch updated user
    const updatedUser = await db.collection('users').findOne({
      _id: new ObjectId(userId)
    })

    if (updatedUser) {
      const { password: _, ...userWithoutPassword } = updatedUser as any
      return NextResponse.json({
        success: true,
        user: {
          ...userWithoutPassword,
          _id: updatedUser._id?.toString()
        }
      })
    }

    return NextResponse.json({
      success: false,
      error: 'User not found after update'
    }, { status: 404 })

  } catch (error) {
    console.error('Update user error:', error)
    return NextResponse.json(
      { error: 'Failed to update user' },
      { status: 500 }
    )
  }
}
