import { NextResponse } from 'next/server';
import { Client } from 'pg';

export const dynamic = 'force-dynamic';

export async function GET() {
    const connectionString = process.env.DATABASE_URL;

    if (!connectionString) {
        return NextResponse.json({ error: 'DATABASE_URL is not set' }, { status: 500 });
    }

    // 安全のためパスワードをマスクして表示
    const maskedUrl = connectionString.replace(/:([^:@]+)@/, ':****@');

    const client = new Client({
        connectionString,
        ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined,
    });

    try {
        await client.connect();
        const result = await client.query('SELECT NOW()');
        await client.end();

        return NextResponse.json({
            status: 'success',
            message: 'Connected to database successfully',
            timestamp: result.rows[0].now,
            url_debug: maskedUrl
        });
    } catch (error: any) {
        return NextResponse.json({
            status: 'error',
            message: error.message,
            code: error.code,
            url_debug: maskedUrl
        }, { status: 500 });
    }
}
