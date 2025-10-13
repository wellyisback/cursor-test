import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

// GET - 獲取所有 API 金鑰
export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('api_keys')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching API keys:', error)
      return NextResponse.json({ error: 'Failed to fetch API keys' }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST - 創建新的 API 金鑰
export async function POST(request) {
  try {
    const body = await request.json()
    const { name, description, permissions, monthly_limit } = body

    // 生成隨機 API 金鑰
    const apiKey = `tvly-${Math.random().toString(36).substr(2, 32)}`

    const { data, error } = await supabaseAdmin
      .from('api_keys')
      .insert([
        {
          name,
          description: description || '',
          key: apiKey,
          permissions: permissions || [],
          monthly_limit: monthly_limit || 1000,
          usage: 0,
          last_used: null
        }
      ])
      .select()

    if (error) {
      console.error('Error creating API key:', error)
      return NextResponse.json({ error: 'Failed to create API key' }, { status: 500 })
    }

    return NextResponse.json(data[0], { status: 201 })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

