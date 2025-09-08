import { type NextRequest } from 'next/server'
import { Prisma, PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams
  const category = searchParams.get('category')
  const search = searchParams.get('search') || ''
  const sort =
    searchParams.get('sort') === 'asc'
      ? Prisma.SortOrder.asc
      : Prisma.SortOrder.desc

  const whereCondition = category
    ? {
        category: {
          is: {
            name: category
          }
        },
        title: {
          contains: search,
          mode: Prisma.QueryMode.insensitive,
        },
      }
    : {
        title: {
          contains: search,
          mode: Prisma.QueryMode.insensitive,
        },
      }

  try {
    const posts = await prisma.post.findMany({
      where: whereCondition,
      orderBy: {
        createdAt: sort,
      } as any,
      include: {
        category: true
      }
    })
    return Response.json(posts)
  } catch (error) {
    return new Response(String(error), {
      status: 500,
    })
  }
}

export async function POST(req: Request) {
  try {
    const { title, content, categoryId } = await req.json()
    const newPost = await prisma.post.create({
      data: {
        title,
        content,
        categoryId: Number (categoryId),
      },
    })
    return Response.json(newPost)
  } catch (error) {
    return new Response(error as BodyInit, {
      status: 500,
    })
  }
}