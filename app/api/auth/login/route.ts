import { NextResponse } from 'next/server'
import { getMongoClient } from '@/lib/mongodb'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { gmail, password } = body

    // Validation
    if (!gmail || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    // Connect to MongoDB
    const db = await getMongoClient()
    if (!db) {
      return NextResponse.json(
        { error: 'Database connection failed' },
        { status: 500 }
      )
    }

    // Find user in database (case-insensitive email)
    const user = await db.collection('users').findOne({
      gmail: gmail.toLowerCase().trim()
    })

    if (!user || user.password !== password) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Return user data (without password)
    const { password: _, ...userWithoutPassword } = user

    return NextResponse.json({
      success: true,
      user: {
        ...userWithoutPassword,
        _id: user._id?.toString()
      }
    })

  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'Login failed' },
      { status: 500 }
    )
  }
}
