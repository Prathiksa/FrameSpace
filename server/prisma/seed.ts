import { PrismaClient, PhotoVisibility, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

const prisma = new PrismaClient();

const CATEGORIES = [
  {
    name: 'Landscape',
    slug: 'landscape',
    description: 'Mountains, coastlines, valleys, and expansive natural scenes.',
    coverImage: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=900&q=80',
  },
  {
    name: 'Street',
    slug: 'street',
    description: 'Candid moments, rhythm, and geometry from everyday city life.',
    coverImage: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=900&q=80',
  },
  {
    name: 'Portrait',
    slug: 'portrait',
    description: 'Intimate character studies and expressive human storytelling.',
    coverImage: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=900&q=80',
  },
  {
    name: 'Architecture',
    slug: 'architecture',
    description: 'Lines, shadows, interiors, and sculpted urban form.',
    coverImage: 'https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=900&q=80',
  },
  {
    name: 'Wildlife',
    slug: 'wildlife',
    description: 'Animals observed patiently in their natural habitats.',
    coverImage: 'https://images.unsplash.com/photo-1474511320723-9a56873867b5?w=900&q=80',
  },
  {
    name: 'Night',
    slug: 'night',
    description: 'Low-light atmospheres, neon rain, and star-filled skies.',
    coverImage: 'https://images.unsplash.com/photo-1507400492013-162706c8c05e?w=900&q=80',
  },
  {
    name: 'Travel',
    slug: 'travel',
    description: 'Open roads, distant cultures, and places worth remembering.',
    coverImage: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900&q=80',
  },
  {
    name: 'Minimal',
    slug: 'minimal',
    description: 'Negative space, quiet color palettes, and distilled composition.',
    coverImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&q=80',
  },
];

const SAMPLE_CREATORS = [
  {
    username: 'aarav_sen',
    email: 'aarav@framespace.local',
    fullName: 'Aarav Sen',
    location: 'Shimla, India',
    bio: 'Mountain light chaser documenting alpine silence, morning fog, and slow Himalayan trails.',
    website: 'https://unsplash.com',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80',
  },
  {
    username: 'mira_kato',
    email: 'mira@framespace.local',
    fullName: 'Mira Kato',
    location: 'Kyoto, Japan',
    bio: 'Editorial and street photographer drawn to blue hour reflections, quiet alleys, and film grain.',
    website: 'https://unsplash.com',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80',
  },
  {
    username: 'daniel_cruz',
    email: 'daniel@framespace.local',
    fullName: 'Daniel Cruz',
    location: 'Lisbon, Portugal',
    bio: 'Architectural forms, coastal roads, and harsh afternoon shadows across southern Europe.',
    website: 'https://unsplash.com',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80',
  },
  {
    username: 'isha_rao',
    email: 'isha@framespace.local',
    fullName: 'Isha Rao',
    location: 'Kochi, India',
    bio: 'Long-exposure ocean studies, monsoon streets, and candid documentary portraits.',
    website: 'https://unsplash.com',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80',
  },
];

const SAMPLE_PHOTOS = [
  {
    creator: 'aarav_sen',
    category: 'landscape',
    title: 'Quiet Mornings Over the Valley',
    description: 'First light slipping across alpine ridges before the mist lifts from the lake.',
    imageUrl: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1400&q=85',
    publicId: 'seed/quiet-mornings',
    tags: 'mountains,morning,mist,alpine,lake',
    width: 1400,
    height: 1750,
    isFeatured: true,
    views: 412,
  },
  {
    creator: 'mira_kato',
    category: 'landscape',
    title: 'Amber First Light',
    description: 'Golden-hour warmth flooding the valley floor after an overnight rain.',
    imageUrl: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=1400&q=85',
    publicId: 'seed/amber-first-light',
    tags: 'sunrise,goldenhour,field,fog',
    width: 1400,
    height: 980,
    isFeatured: true,
    views: 325,
  },
  {
    creator: 'daniel_cruz',
    category: 'travel',
    title: 'Open Roads North',
    description: 'Two lanes cutting straight into the horizon at the quietest hour of the afternoon.',
    imageUrl: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1400&q=85',
    publicId: 'seed/open-roads',
    tags: 'roadtrip,horizon,travel,solitude',
    width: 1400,
    height: 1050,
    isFeatured: true,
    views: 280,
  },
  {
    creator: 'isha_rao',
    category: 'minimal',
    title: 'Between Tides',
    description: 'A long-exposure study in slate blues where swell and sky merge into a single line.',
    imageUrl: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=1400&q=85',
    publicId: 'seed/between-tides',
    tags: 'ocean,minimal,longexposure,blue',
    width: 1400,
    height: 1680,
    isFeatured: true,
    views: 249,
  },
  {
    creator: 'aarav_sen',
    category: 'landscape',
    title: 'Above the Cloud Line',
    description: 'Granite spires rising briefly out of shifting weather just after dusk.',
    imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1400&q=85',
    publicId: 'seed/above-clouds',
    tags: 'peaks,dusk,alpine,dramatic',
    width: 1400,
    height: 940,
    isFeatured: true,
    views: 510,
  },
  {
    creator: 'mira_kato',
    category: 'street',
    title: 'Midnight Avenue',
    description: 'Rain-soaked asphalt catching the glow of late-night intersections.',
    imageUrl: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=1400&q=85',
    publicId: 'seed/midnight-avenue',
    tags: 'city,rain,night,reflections',
    width: 1400,
    height: 1850,
    isFeatured: true,
    views: 376,
  },
  {
    creator: 'daniel_cruz',
    category: 'architecture',
    title: 'Monolith in Sunlight',
    description: 'Brutalist concrete softened by late-afternoon shadow play.',
    imageUrl: 'https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=1400&q=85',
    publicId: 'seed/monolith-sunlight',
    tags: 'architecture,geometry,concrete,shadow',
    width: 1400,
    height: 1120,
    isFeatured: false,
    views: 194,
  },
  {
    creator: 'isha_rao',
    category: 'portrait',
    title: 'Soft Window Light',
    description: 'Unstaged portrait photographed beside an east-facing balcony door.',
    imageUrl: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=1400&q=85',
    publicId: 'seed/soft-window-light',
    tags: 'portrait,naturallight,editorial,studio',
    width: 1400,
    height: 1750,
    isFeatured: false,
    views: 263,
  },
  {
    creator: 'aarav_sen',
    category: 'wildlife',
    title: 'Autumn Fox',
    description: 'A quiet pause in the tall grass before disappearing back into the pines.',
    imageUrl: 'https://images.unsplash.com/photo-1474511320723-9a56873867b5?w=1400&q=85',
    publicId: 'seed/autumn-fox',
    tags: 'wildlife,fox,autumn,forest',
    width: 1400,
    height: 930,
    isFeatured: false,
    views: 318,
  },
  {
    creator: 'mira_kato',
    category: 'night',
    title: 'Quiet Constellations',
    description: 'Thirty-second exposure above the treeline with barely a breath of wind.',
    imageUrl: 'https://images.unsplash.com/photo-1507400492013-162706c8c05e?w=1400&q=85',
    publicId: 'seed/quiet-constellations',
    tags: 'night,stars,astrophotography,silhouette',
    width: 1400,
    height: 1000,
    isFeatured: false,
    views: 291,
  },
  {
    creator: 'daniel_cruz',
    category: 'landscape',
    title: 'Into the Green Canopy',
    description: 'Sunbeams cutting straight through old-growth forest mist.',
    imageUrl: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1400&q=85',
    publicId: 'seed/green-canopy',
    tags: 'forest,sunbeams,green,trees',
    width: 1400,
    height: 960,
    isFeatured: false,
    views: 205,
  },
  {
    creator: 'isha_rao',
    category: 'minimal',
    title: 'Pale Shoreline',
    description: 'Soft seafoam withdrawing slowly from warm morning sand.',
    imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1400&q=85',
    publicId: 'seed/pale-shoreline',
    tags: 'beach,minimal,pastel,calm',
    width: 1400,
    height: 933,
    isFeatured: false,
    views: 174,
  },
];

async function main() {
  console.log('Seeding FrameSpace database...');

  // 1. Seed categories
  const categoryMap = new Map<string, number>();
  for (const cat of CATEGORIES) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, coverImage: cat.coverImage },
      create: cat,
    });
    categoryMap.set(cat.slug, record.id);
  }
  console.log(`Seeded ${categoryMap.size} categories.`);

  // 2. Optional Admin user from environment variables (never hardcoded)
  const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD?.trim();
  const adminUsername = process.env.SEED_ADMIN_USERNAME?.trim().toLowerCase() || 'framespace_admin';

  if (adminEmail && adminPassword && adminPassword.length >= 8) {
    const hash = await bcrypt.hash(adminPassword, 12);
    await prisma.user.upsert({
      where: { email: adminEmail },
      update: { role: UserRole.ADMIN, passwordHash: hash },
      create: {
        email: adminEmail,
        username: adminUsername,
        fullName: 'FrameSpace Admin',
        passwordHash: hash,
        role: UserRole.ADMIN,
        bio: 'Community curator and administrator.',
      },
    });
    console.log(`Ensured admin account exists for ${adminEmail}.`);
  }

  // 3. Seed sample gallery community data unless disabled
  if (process.env.SEED_SAMPLE_DATA !== 'false') {
    const creatorMap = new Map<string, number>();
    for (const c of SAMPLE_CREATORS) {
      const existing = await prisma.user.findUnique({ where: { username: c.username } });
      if (existing) {
        creatorMap.set(c.username, existing.id);
        continue;
      }
      // Generate an unguessable random password hash for showcase accounts
      const randomSecret = crypto.randomBytes(32).toString('hex');
      const passwordHash = await bcrypt.hash(randomSecret, 10);
      const user = await prisma.user.create({
        data: {
          username: c.username,
          email: c.email,
          fullName: c.fullName,
          location: c.location,
          bio: c.bio,
          website: c.website,
          avatar: c.avatar,
          passwordHash,
          role: UserRole.USER,
        },
      });
      creatorMap.set(c.username, user.id);
    }

    const photoMap = new Map<string, number>();
    for (const p of SAMPLE_PHOTOS) {
      const userId = creatorMap.get(p.creator);
      const categoryId = categoryMap.get(p.category) ?? null;
      if (!userId) continue;

      const record = await prisma.photo.upsert({
        where: { publicId: p.publicId },
        update: {
          title: p.title,
          description: p.description,
          imageUrl: p.imageUrl,
          categoryId,
          tags: p.tags,
          isFeatured: p.isFeatured,
        },
        create: {
          userId,
          categoryId,
          title: p.title,
          description: p.description,
          imageUrl: p.imageUrl,
          publicId: p.publicId,
          tags: p.tags,
          width: p.width,
          height: p.height,
          views: p.views,
          isFeatured: p.isFeatured,
          visibility: PhotoVisibility.PUBLIC,
        },
      });
      photoMap.set(p.publicId, record.id);
    }

    // Seed mutual follows
    const usernames = Array.from(creatorMap.keys());
    const pairs: Array<[string, string]> = [
      ['aarav_sen', 'mira_kato'],
      ['aarav_sen', 'isha_rao'],
      ['mira_kato', 'aarav_sen'],
      ['mira_kato', 'daniel_cruz'],
      ['daniel_cruz', 'aarav_sen'],
      ['daniel_cruz', 'mira_kato'],
      ['isha_rao', 'mira_kato'],
      ['isha_rao', 'daniel_cruz'],
    ];
    for (const [f, t] of pairs) {
      const followerId = creatorMap.get(f);
      const followingId = creatorMap.get(t);
      if (followerId && followingId) {
        await prisma.follow.upsert({
          where: { followerId_followingId: { followerId, followingId } },
          update: {},
          create: { followerId, followingId },
        });
      }
    }

    // Seed likes
    for (const [pubId, photoId] of photoMap.entries()) {
      for (const uname of usernames) {
        const userId = creatorMap.get(uname);
        if (!userId) continue;
        // Deterministic spread so counts vary organically
        if ((photoId + userId) % 2 === 0 || pubId.includes('quiet') || pubId.includes('above')) {
          await prisma.like.upsert({
            where: { userId_photoId: { userId, photoId } },
            update: {},
            create: { userId, photoId },
          });
        }
      }
    }

    // Seed comments (only if empty to stay idempotent)
    const commentCount = await prisma.comment.count();
    if (commentCount === 0) {
      const commentsSeed = [
        { pubId: 'seed/quiet-mornings', user: 'mira_kato', content: 'The calm separation between the mist and the ridge line is extraordinary.' },
        { pubId: 'seed/quiet-mornings', user: 'daniel_cruz', content: 'Feels like stepping into complete silence. Beautiful grading.' },
        { pubId: 'seed/midnight-avenue', user: 'isha_rao', content: 'The wet pavement reflections carry the entire mood of this frame.' },
        { pubId: 'seed/between-tides', user: 'aarav_sen', content: 'Subtle tones and balanced horizon—really serene.' },
        { pubId: 'seed/above-clouds', user: 'daniel_cruz', content: 'Timing the cloud break like this takes serious patience.' },
      ];
      for (const c of commentsSeed) {
        const photoId = photoMap.get(c.pubId);
        const userId = creatorMap.get(c.user);
        if (photoId && userId) {
          await prisma.comment.create({ data: { photoId, userId, content: c.content } });
        }
      }
    }

    // Seed a curated public collection per creator (if none yet)
    const collectionCount = await prisma.collection.count();
    if (collectionCount === 0) {
      const aaravId = creatorMap.get('aarav_sen');
      const miraId = creatorMap.get('mira_kato');
      if (aaravId) {
        const col = await prisma.collection.create({
          data: {
            userId: aaravId,
            name: 'Still Horizons',
            description: 'Quiet landscapes and minimal seascapes that hold a deep breath.',
            isPublic: true,
          },
        });
        for (const pubId of ['seed/quiet-mornings', 'seed/between-tides', 'seed/pale-shoreline', 'seed/amber-first-light']) {
          const photoId = photoMap.get(pubId);
          if (photoId) {
            await prisma.collectionPhoto.create({ data: { collectionId: col.id, photoId } });
          }
        }
      }
      if (miraId) {
        const col = await prisma.collection.create({
          data: {
            userId: miraId,
            name: 'After Dusk',
            description: 'Blue hour, neon reflections, and starlit stillness.',
            isPublic: true,
          },
        });
        for (const pubId of ['seed/midnight-avenue', 'seed/quiet-constellations', 'seed/above-clouds']) {
          const photoId = photoMap.get(pubId);
          if (photoId) {
            await prisma.collectionPhoto.create({ data: { collectionId: col.id, photoId } });
          }
        }
      }
    }

    // Seed challenges (active, upcoming, completed)
    const challengeCount = await prisma.challenge.count();
    if (challengeCount === 0) {
      const now = new Date();
      const day = 24 * 60 * 60 * 1000;

      const active1 = await prisma.challenge.create({
        data: {
          title: 'First Light',
          theme: 'Morning Atmosphere',
          description: 'Capture the first thirty minutes of natural light—mist, warm edges, empty streets, or quiet interiors waking up.',
          coverImage: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=1200&q=80',
          startDate: new Date(now.getTime() - 10 * day),
          endDate: new Date(now.getTime() + 20 * day),
        },
      });

      await prisma.challenge.create({
        data: {
          title: 'Geometry of Shade',
          theme: 'Architecture & Minimalism',
          description: 'Explore crisp lines, repeating facades, and dramatic shadows sculpted by midday or late-afternoon sun.',
          coverImage: 'https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=1200&q=80',
          startDate: new Date(now.getTime() + 5 * day),
          endDate: new Date(now.getTime() + 35 * day),
        },
      });

      const completed1 = await prisma.challenge.create({
        data: {
          title: 'After the Rain',
          theme: 'Reflections & Mood',
          description: 'Streets, windows, and horizons transformed by fresh rain and overcast skies.',
          coverImage: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=1200&q=80',
          startDate: new Date(now.getTime() - 45 * day),
          endDate: new Date(now.getTime() - 12 * day),
        },
      });

      const p1 = photoMap.get('seed/quiet-mornings');
      const p2 = photoMap.get('seed/amber-first-light');
      const p3 = photoMap.get('seed/midnight-avenue');
      const aaravId = creatorMap.get('aarav_sen');
      const miraId = creatorMap.get('mira_kato');

      if (p1 && aaravId) {
        await prisma.challengeEntry.create({ data: { challengeId: active1.id, photoId: p1, userId: aaravId } });
      }
      if (p2 && miraId) {
        await prisma.challengeEntry.create({ data: { challengeId: active1.id, photoId: p2, userId: miraId } });
      }
      if (p3 && miraId) {
        await prisma.challengeEntry.create({ data: { challengeId: completed1.id, photoId: p3, userId: miraId } });
      }
    }

    console.log('Seeded sample community photographers, photos, collections, and challenges.');
  }

  console.log('FrameSpace seed complete.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
