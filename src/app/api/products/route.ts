import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { INITIAL_PRODUCTS } from '@/lib/dummy-data';

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
      include: { umkm: true },
    });

    if (!products || products.length === 0) {
      return NextResponse.json(INITIAL_PRODUCTS);
    }

    return NextResponse.json(products);
  } catch (error) {
    // Fallback to static seed data if DB is not yet connected locally
    return NextResponse.json(INITIAL_PRODUCTS);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const newProduct = await prisma.product.create({
      data: {
        umkmId: body.umkmId,
        productName: body.productName,
        price: parseFloat(body.price),
        imageUrl: body.imageUrl || null,
        description: body.description || null,
        category: body.category || 'AGRICULTURE',
        isAvailable: body.isAvailable ?? true,
      },
    });

    return NextResponse.json(newProduct, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Gagal menyimpan data produk.' }, { status: 500 });
  }
}
