import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
    const connectionString = process.env.DATABASE_URL;

    // 安全のためパスワードをマスクして表示
    const maskedUrl = connectionString
        ? connectionString.replace(/:([^:@]+)@/, ':****@')
        : 'Not Set';

    try {
        // Prismaを使って単純なクエリを実行（接続テスト）
        const result = await prisma.$queryRaw`SELECT NOW()`;

        return NextResponse.json({
            status: 'success',
            message: 'Connected to database successfully via Prisma',
            timestamp: result,
            url_debug: maskedUrl
        });
    } catch (error: any) {
        return NextResponse.json({
            status: 'error',
            message: error.message,
            code: error.code,
            meta: error.meta,
            url_debug: maskedUrl
        }, { status: 500 });
    }
}
