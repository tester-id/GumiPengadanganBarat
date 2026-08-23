import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { INITIAL_UMKMS } from '@/lib/dummy-data';

export async function GET() {
  try {
    const commodities = await prisma.umkmCommodity.findMany({
      orderBy: { createdAt: 'desc' },
      include: { products: true },
    });

    if (!commodities || commodities.length === 0) {
      return NextResponse.json(INITIAL_UMKMS);
    }

    return NextResponse.json(commodities);
  } catch (error) {
    // Fallback to static seed data if DB is not yet connected locally
    return NextResponse.json(INITIAL_UMKMS);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const slugVal = body.slug || body.name?.toLowerCase().replace(/[^a-z0-9]+/g, '-') || `umkm-${Date.now()}`;

    const newCommodity = await prisma.umkmCommodity.create({
      data: {
        slug: slugVal,
        name: body.name,
        category: body.category || 'AGRICULTURE',
        ownerName: body.ownerName,
        phoneNumber: body.phoneNumber,
        latitude: parseFloat(body.latitude),
        longitude: parseFloat(body.longitude),
        description: body.description || null,
        address: body.address || null,
      },
    });

    return NextResponse.json(newCommodity, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Gagal menyimpan data komoditas.' }, { status: 500 });
  }
}
