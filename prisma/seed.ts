import 'dotenv/config';
import {
  PrismaClient,
  RoleEnum,
  ResumeSectionEnum,
  ProjectStatus,
  BlogStatus,
} from '../generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

function tagConnect(names: string[]) {
  if (!names.length) return undefined;
  return {
    connectOrCreate: names.map((name) => ({
      where: { name },
      create: { name },
    })),
  };
}

async function seedUsers() {
  const envEmail = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!envEmail || !password) {
    console.error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env');
    process.exit(1);
  }

  const admins: { email: string; name: string }[] = [
    { email: 'admin@gmail.com', name: 'Admin' },
    { email: 'birajbuddhacharya@gmail.com', name: 'Biraj Buddhacharya' },
  ];

  if (!admins.some((a) => a.email.toLowerCase() === envEmail.toLowerCase())) {
    admins.push({ email: envEmail, name: 'Admin' });
  }

  for (const admin of admins) {
    const existing = await prisma.user.findFirst({
      where: { email: admin.email },
    });

    if (!existing) {
      const hashed = await bcrypt.hash(password, 12);
      await prisma.user.create({
        data: {
          email: admin.email,
          password: hashed,
          name: admin.name,
          role: RoleEnum.ADMIN,
        },
      });
      console.log(`Admin created: ${admin.email}`);
    } else {
      console.log(`Admin already exists: ${admin.email}`);
    }
  }
}

async function seedProfile() {
  const profileData = {
    name: 'Biraj Buddhacharya',
    headline: 'AI Engineer & Full-stack Developer',
    heroDescription:
      'Machine learning engineer and full-stack developer. I build backends that think — RAG chatbots, recommendation engines and analytics systems — and the interfaces that make them usable.',
    location: 'Kathmandu, Nepal',
    avatarImage:
      'https://res.cloudinary.com/dm3mmquj1/image/upload/v1790610564/portfolio/images/rva8ijw8luepbjfi9v4a.jpg',
    coverImage:
      'https://res.cloudinary.com/dm3mmquj1/image/upload/v1790788362/portfolio/images/wvcyvttqxjp5cnoaafxj.png',
    paragraphs: [
      'I build systems that sit at the intersection of machine learning and product engineering, from intent recognition pipelines to the REST APIs and React frontends that ship them.',
      "Over the past few years I've shipped ERP systems, recommendation engines, and client-facing products for teams that needed both the ML and the plumbing done right.",
    ],
    facts: [
      { k: 'Based in', v: 'Kathmandu, Nepal' },
      { k: 'Focus', v: 'AI + Full-stack' },
      { k: 'Currently', v: 'Dallotech' },
      { k: 'Open to', v: 'Freelance & full-time' },
    ],
    stats: [],
    ticker: [
      'TypeScript',
      'NLP',
      'LangChain',
      'LangGraph',
      'Python',
      'PyTorch',
      'HuggingFace',
      'React',
      'NextJS',
      'NestJS',
      'Express',
      'Postgres',
      'Redis',
      'BullMQ',
      'Nginx',
      'Docker',
    ],
    ctaLabel: 'Hire me',
    footerNote: 'built from scratch',
    resumePdfUrl:
      'https://res.cloudinary.com/dm3mmquj1/raw/upload/v1790706747/portfolio/resumes/qdteraglrrrfkjurbjnb.pdf',
    emailNotifications: true,
  };

  await prisma.profile.upsert({
    where: { id: 1 },
    create: {
      id: 1,
      ...profileData,
    },
    update: profileData,
  });
  console.log('Profile seeded');
}

async function seedTags() {
  // Orphan duplicate tag "DataProcessing" intentionally omitted.
  const tags = [
    {
      id: 'cmutkl418000004jnwt57y0i9',
      name: 'Analytics',
      color: null,
      createdAt: '2026-10-04T08:39:36.620Z',
    },
    {
      id: 'cmutklcxx000104jnitgtsbpo',
      name: 'Redux',
      color: null,
      createdAt: '2026-10-04T08:39:48.165Z',
    },
    {
      id: 'cmutklh6f000204jni6ed6ypa',
      name: 'NextJS',
      color: null,
      createdAt: '2026-10-04T08:39:53.655Z',
    },
    {
      id: 'cmuy8j7z4000004l8fuvjzcrx',
      name: 'CRM',
      color: null,
      createdAt: '2026-10-07T15:01:03.904Z',
    },
    {
      id: 'cmuy8l69a000004lbhcocxne1',
      name: 'ExpressJS',
      color: null,
      createdAt: '2026-10-07T15:02:34.990Z',
    },
    {
      id: 'cmuyb5utr000004jwfugjm1jt',
      name: 'RAG',
      color: null,
      createdAt: '2026-10-07T16:14:39.183Z',
    },
    {
      id: 'cmuybehfs000004l8rsa2q4do',
      name: 'Flask',
      color: null,
      createdAt: '2026-10-07T16:21:21.736Z',
    },
    {
      id: 'cmv91ezyn000008kz8ute199z',
      name: 'PyTorch',
      color: null,
      createdAt: '2026-10-15T04:27:17.519Z',
    },
    {
      id: 'cmv91f5q9000007jxg6c4kdbk',
      name: 'CV',
      color: null,
      createdAt: '2026-10-15T04:27:24.993Z',
    },
    {
      id: 'cmv91fdif000107jxy6jeci9d',
      name: 'ML',
      color: null,
      createdAt: '2026-10-15T04:27:35.079Z',
    },
    {
      id: 'cmv91jpal000007l5mh5g0nre',
      name: 'ScikitLearn',
      color: null,
      createdAt: '2026-10-15T04:30:56.973Z',
    },
    {
      id: 'cmv91ok0j000107l2ksgt8snt',
      name: 'Data Processing',
      color: null,
      createdAt: '2026-10-15T04:34:43.411Z',
    },
    {
      id: 'cmv920fdj000007l7m8kwjgvg',
      name: 'Khalti',
      color: null,
      createdAt: '2026-10-15T04:43:57.272Z',
    },
  ];

  for (const tag of tags) {
    await prisma.tag.upsert({
      where: { name: tag.name },
      create: {
        id: tag.id,
        name: tag.name,
        color: tag.color,
        createdAt: new Date(tag.createdAt),
      },
      update: {},
    });
  }
  console.log('Tags seeded');
}

async function seedGallery() {
  const items = [
    {
      id: 'cmv927oe0000407l27htot2q1',
      publicId: 'portfolio/images/jkxe8z4mszhcd0abnvfg',
      url: 'https://res.cloudinary.com/dm3mmquj1/image/upload/v1792039774/portfolio/images/jkxe8z4mszhcd0abnvfg.jpg',
      format: 'jpg',
      type: 'image',
      alt: 'RiskVision screenshot 2',
      folder: 'portfolio/images',
      bytes: 121382,
      width: 2478,
      height: 1359,
      createdAt: '2026-10-15T04:49:35.544Z',
    },
    {
      id: 'cmv926ukj000307l2qfbmltga',
      publicId: 'portfolio/images/pjjih1lgduuum3pdjcmc',
      url: 'https://res.cloudinary.com/dm3mmquj1/image/upload/v1792039736/portfolio/images/pjjih1lgduuum3pdjcmc.jpg',
      format: 'jpg',
      type: 'image',
      alt: 'RiskVision cover image',
      folder: 'portfolio/images',
      bytes: 165999,
      width: 2478,
      height: 1359,
      createdAt: '2026-10-15T04:48:56.899Z',
    },
    {
      id: 'cmv926hwg000207l245jd356k',
      publicId: 'portfolio/images/rhcmuh5bovdaykybzu5e',
      url: 'https://res.cloudinary.com/dm3mmquj1/image/upload/v1792039719/portfolio/images/rhcmuh5bovdaykybzu5e.png',
      format: 'png',
      type: 'image',
      alt: 'RiskVision screenshot 1',
      folder: 'portfolio/images',
      bytes: 53709,
      width: 2478,
      height: 1359,
      createdAt: '2026-10-15T04:48:40.480Z',
    },
    {
      id: 'cmv91xw1l000008l0j692cbk2',
      publicId: 'portfolio/images/mfvmheq927aeflrac8qg',
      url: 'https://res.cloudinary.com/dm3mmquj1/image/upload/v1792039318/portfolio/images/mfvmheq927aeflrac8qg.jpg',
      format: 'jpg',
      type: 'image',
      alt: 'Eventify cover image',
      folder: 'portfolio/images',
      bytes: 214929,
      width: 2478,
      height: 1359,
      createdAt: '2026-10-15T04:41:58.906Z',
    },
    {
      id: 'cmv8590rx000008lbhmlazcyo',
      publicId: 'portfolio/images/q4haw4b9w9tn7rq4fwrv',
      url: 'https://res.cloudinary.com/dm3mmquj1/image/upload/v1791984409/portfolio/images/q4haw4b9w9tn7rq4fwrv.png',
      format: 'png',
      type: 'image',
      alt: 'Tathyanka cover image',
      folder: 'portfolio/images',
      bytes: 94943,
      width: 1767,
      height: 1482,
      createdAt: '2026-10-14T13:26:50.925Z',
    },
    {
      id: 'cmv855ckj000008l3si2n6ue4',
      publicId: 'portfolio/images/xad6sfqktfjbekxdqvhn',
      url: 'https://res.cloudinary.com/dm3mmquj1/image/upload/v1791984238/portfolio/images/xad6sfqktfjbekxdqvhn.jpg',
      format: 'jpg',
      type: 'image',
      alt: 'Jeevan Vigyan cover image',
      folder: 'portfolio/images',
      bytes: 215574,
      width: 1400,
      height: 1000,
      createdAt: '2026-10-14T13:23:59.587Z',
    },
    {
      id: 'cmupqv0mi000004jv9aj7lkhf',
      publicId: 'portfolio/images/ytoz1y6urb9wzwviyzbv',
      url: 'https://res.cloudinary.com/dm3mmquj1/image/upload/v1790871850/portfolio/images/ytoz1y6urb9wzwviyzbv.jpg',
      format: 'jpg',
      type: 'image',
      alt: 'Jeevan Vigyan gallery image',
      folder: 'portfolio/images',
      bytes: 409647,
      width: 2468,
      height: 1399,
      createdAt: '2026-10-01T16:24:11.754Z',
    },
    {
      id: 'cmuowli3r000004k15d25t05m',
      publicId: 'portfolio/images/sui9lduxapr0jmxeppq6',
      url: 'https://res.cloudinary.com/dm3mmquj1/image/upload/v1790821017/portfolio/images/sui9lduxapr0jmxeppq6.png',
      format: 'png',
      type: 'image',
      alt: 'Portfolio project image',
      folder: 'portfolio/images',
      bytes: 119406,
      width: 2483,
      height: 1397,
      createdAt: '2026-10-01T02:16:59.367Z',
    },
    {
      id: 'cmuod5l7r000004jrruz0cdo2',
      publicId: 'portfolio/images/wvcyvttqxjp5cnoaafxj',
      url: 'https://res.cloudinary.com/dm3mmquj1/image/upload/v1790788362/portfolio/images/wvcyvttqxjp5cnoaafxj.png',
      format: 'png',
      type: 'image',
      alt: 'Portfolio hero cover image',
      folder: 'portfolio/images',
      bytes: 469457,
      width: 2048,
      height: 1360,
      createdAt: '2026-09-30T17:12:44.199Z',
    },
    {
      id: 'cmuo4530f000004lb6o5tflxb',
      publicId: 'portfolio/images/t7qpik2l8nso51liulet',
      url: 'https://res.cloudinary.com/dm3mmquj1/image/upload/v1790773223/portfolio/images/t7qpik2l8nso51liulet.jpg',
      format: 'jpg',
      type: 'image',
      alt: 'Portfolio image asset',
      folder: 'portfolio/images',
      bytes: 197964,
      width: 1024,
      height: 1024,
      createdAt: '2026-09-30T13:00:24.063Z',
    },
    {
      id: 'cmunr9cu4000004l6tjt24j2j',
      publicId: 'portfolio/images/emgsensu6jm73ghe82r0',
      url: 'https://res.cloudinary.com/dm3mmquj1/image/upload/v1790751587/portfolio/images/emgsensu6jm73ghe82r0.jpg',
      format: 'jpg',
      type: 'image',
      alt: 'Portfolio image asset',
      folder: 'portfolio/images',
      bytes: 78461,
      width: 1200,
      height: 675,
      createdAt: '2026-09-30T06:59:48.412Z',
    },
    {
      id: 'cmunr4vdq000004ldv8eyywp0',
      publicId: 'portfolio/images/pg1soo7xgbbtyhkl8mub',
      url: 'https://res.cloudinary.com/dm3mmquj1/image/upload/v1790751377/portfolio/images/pg1soo7xgbbtyhkl8mub.jpg',
      format: 'jpg',
      type: 'image',
      alt: 'Portfolio image asset',
      folder: 'portfolio/images',
      bytes: 78461,
      width: 1200,
      height: 675,
      createdAt: '2026-09-30T06:56:19.166Z',
    },
    {
      id: 'cmun0qrjn000004jtiqpo8pw3',
      publicId: 'portfolio/resumes/Biraj_CV.pdf_1790707050613.pdf',
      url: 'https://res.cloudinary.com/dm3mmquj1/raw/upload/v1790707050/portfolio/resumes/Biraj_CV.pdf_1790707050613.pdf',
      format: 'pdf',
      type: 'pdf',
      alt: 'Biraj Buddhacharya CV',
      folder: 'portfolio/resumes',
      bytes: 45800,
      width: null,
      height: null,
      createdAt: '2026-09-29T18:37:30.995Z',
    },
    {
      id: 'cmun0k9sj000004ic7yan77hp',
      publicId: 'portfolio/resumes/qdteraglrrrfkjurbjnb.pdf',
      url: 'https://res.cloudinary.com/dm3mmquj1/raw/upload/v1790706747/portfolio/resumes/qdteraglrrrfkjurbjnb.pdf',
      format: 'pdf',
      type: 'pdf',
      alt: 'Biraj Buddhacharya CV',
      folder: 'portfolio/resumes',
      bytes: 45800,
      width: null,
      height: null,
      createdAt: '2026-09-29T18:32:28.051Z',
    },
    {
      id: 'cmumzip65000004l231xwcv6z',
      publicId: 'portfolio/resumes/kkmxonnh81k63rznsaoz.pdf',
      url: 'https://res.cloudinary.com/dm3mmquj1/raw/upload/v1790704994/portfolio/resumes/kkmxonnh81k63rznsaoz.pdf',
      format: 'pdf',
      type: 'pdf',
      alt: 'Biraj Buddhacharya CV',
      folder: 'portfolio/resumes',
      bytes: 45800,
      width: null,
      height: null,
      createdAt: '2026-09-29T18:03:15.053Z',
    },
    {
      id: 'cmulgxdgt000004l8qamd1g73',
      publicId: 'portfolio/images/aethkiomw0vorgcivucl',
      url: 'https://res.cloudinary.com/dm3mmquj1/image/upload/v1790613299/portfolio/images/aethkiomw0vorgcivucl.png',
      format: 'png',
      type: 'image',
      alt: 'Portfolio project screenshot',
      folder: 'portfolio/images',
      bytes: 54964,
      width: 2417,
      height: 1374,
      createdAt: '2026-09-28T16:35:00.846Z',
    },
    {
      id: 'cmulfar0c000004jq1zsv1r6y',
      publicId: 'portfolio/images/rva8ijw8luepbjfi9v4a',
      url: 'https://res.cloudinary.com/dm3mmquj1/image/upload/v1790610564/portfolio/images/rva8ijw8luepbjfi9v4a.jpg',
      format: 'jpg',
      type: 'image',
      alt: 'Biraj Buddhacharya',
      folder: 'portfolio/images',
      bytes: 97594,
      width: 1366,
      height: 768,
      createdAt: '2026-09-28T15:49:25.693Z',
    },
    {
      id: 'cmuldaqy6000004lhv6xyiqps',
      publicId: 'portfolio/images/n9cbl2xdqnm3cmdzdpl8',
      url: 'https://res.cloudinary.com/dm3mmquj1/image/upload/v1790607205/portfolio/images/n9cbl2xdqnm3cmdzdpl8.jpg',
      format: 'jpg',
      type: 'image',
      alt: 'Portfolio project image',
      folder: 'portfolio/images',
      bytes: 221976,
      width: 2346,
      height: 1218,
      createdAt: '2026-09-28T14:53:26.382Z',
    },
    {
      id: 'cmulcgo9j000004l5pt3w115s',
      publicId: 'portfolio/resumes/ezyv3pa0jumcj0lclkfc.pdf',
      url: 'https://res.cloudinary.com/dm3mmquj1/raw/upload/v1790605802/portfolio/resumes/ezyv3pa0jumcj0lclkfc.pdf',
      format: 'pdf',
      type: 'pdf',
      alt: 'Biraj Buddhacharya CV',
      folder: 'portfolio/resumes',
      bytes: 45800,
      width: null,
      height: null,
      createdAt: '2026-09-28T14:30:03.223Z',
    },
    {
      id: 'cmuk4kaqc000004jm4oib4wzy',
      publicId: 'portfolio/images/bupjd80tio2zusr9sgrp',
      url: 'https://res.cloudinary.com/dm3mmquj1/image/upload/v1790532068/portfolio/images/bupjd80tio2zusr9sgrp.jpg',
      format: 'jpg',
      type: 'image',
      alt: 'Portfolio image asset',
      folder: 'portfolio/images',
      bytes: 78461,
      width: 1200,
      height: 675,
      createdAt: '2026-09-27T18:01:09.204Z',
    },
  ];

  for (const item of items) {
    await prisma.gallery.upsert({
      where: { publicId: item.publicId },
      create: {
        id: item.id,
        publicId: item.publicId,
        url: item.url,
        format: item.format,
        type: item.type,
        alt: item.alt,
        folder: item.folder,
        bytes: item.bytes,
        width: item.width,
        height: item.height,
        createdAt: new Date(item.createdAt),
      },
      update: {
        alt: item.alt,
      },
    });
  }
  console.log('Gallery seeded');
}

async function seedResumeItems() {
  if (await prisma.resumeItem.count()) {
    console.log('Resume items already exist, skipping');
    return;
  }

  await prisma.resumeItem.createMany({
    data: [
      {
        id: 'cmujtxuzi0004uwjujtct6gdb',
        section: ResumeSectionEnum.EXPERIENCE,
        order: 0,
        title: 'AI Engineer & Full-stack Dev',
        organization: 'DalloTech',
        period: '2025 - present',
        location: 'Kathmandu, Nepal',
        body: null,
        points: [
          'Building core AI R&D for an analytics platform — intent recognition, recommendation engine, and query generation.',
          'Developed a full ERP system covering inventory, billing, and reporting.',
          'Designed and shipped REST APIs powering both internal tools and client-facing products.',
        ],
        createdAt: new Date('2026-09-27T13:03:46.206Z'),
      },
      {
        id: 'cmujtxuzi0005uwju7c2lldnd',
        section: ResumeSectionEnum.EXPERIENCE,
        order: 1,
        title: 'Freelance Developer',
        organization: 'Self-employed',
        period: '2024 - 2025',
        location: 'Remote',
        body: null,
        points: [
          'Built an event management platform with real-time ticketing and QR-code check-in.',
          'Developed an ordering system with recommendation features for a restaurant chain.',
          'Delivered ML prototypes for 3 clients: sound classification, document similarity, churn prediction.',
        ],
        createdAt: new Date('2026-09-27T13:03:46.206Z'),
      },
      {
        id: 'cmulf8m6s000004jumfa1p9r3',
        section: ResumeSectionEnum.EXPERIENCE,
        order: 2,
        title: 'DataScience Intern',
        organization: 'Mindrisers Institution of Technology',
        period: '2024 · 3 months',
        location: 'Kathmandu, Nepal',
        body: null,
        points: [
          'Applied Python, Pandas, NumPy, Scikit-learn, and data visualization techniques to analyze datasets and build machine learning models. Developed practical projects involving data preprocessing, exploratory analysis, classification, and predictive modeling.',
        ],
        createdAt: new Date('2026-09-28T15:47:46.132Z'),
      },
      {
        id: 'cmujtxuzi0006uwjushlnej1q',
        section: ResumeSectionEnum.EDUCATION,
        order: 0,
        title: 'B.Sc. Information Technology',
        organization: 'Techspire College, Asia Pacific University',
        period: '2024-Current',
        location: 'Kathmandu, Nepal',
        body: 'Focused on machine learning, distributed systems, and software engineering practices.',
        points: [],
        createdAt: new Date('2026-09-27T13:03:46.206Z'),
      },
      {
        id: 'cmulcfca7000004i6a479mhvq',
        section: ResumeSectionEnum.CERTIFICATION,
        order: 0,
        title: 'Data Science Certification',
        organization: 'Mindrisers Institution of Technology',
        period: '2024 - 6 Months',
        location: 'Kathmandu, Nepal',
        body: 'Completed hands-on training in Python, data analysis, machine learning, data visualization, and applied AI through practical projects',
        points: [],
        createdAt: new Date('2026-09-28T14:29:01.039Z'),
      },
      {
        id: 'cmujtxuzi0009uwjueumfn8z7',
        section: ResumeSectionEnum.SKILL,
        order: 0,
        title: 'Languages',
        organization: null,
        period: null,
        location: null,
        body: 'Python, TypeScript',
        points: [],
        createdAt: new Date('2026-09-27T13:03:46.206Z'),
      },
      {
        id: 'cmujtxuzi000auwjumypkldw1',
        section: ResumeSectionEnum.SKILL,
        order: 1,
        title: 'ML/AI',
        organization: null,
        period: null,
        location: null,
        body: 'PyTorch, scikit-learn, LangChain, TensorFlow, LangGraph, HuggingFace, Llama CPP',
        points: [],
        createdAt: new Date('2026-09-27T13:03:46.206Z'),
      },
      {
        id: 'cmujtxuzi000buwjuud6dszw7',
        section: ResumeSectionEnum.SKILL,
        order: 2,
        title: 'Backend & Infra',
        organization: null,
        period: null,
        location: null,
        body: 'FastAPI, NestJS, PostgreSQL, Docker, Redis',
        points: [],
        createdAt: new Date('2026-09-27T13:03:46.206Z'),
      },
    ],
  });
  console.log('Resume items seeded');
}

async function seedContactLinks() {
  if (await prisma.contactLink.count()) {
    console.log('Contact links already exist, skipping');
    return;
  }

  await prisma.contactLink.createMany({
    data: [
      {
        id: 'cmujtxuqv0000uwjusu50kl1o',
        label: 'Email',
        value: 'birajbuddhacharya@gmail.com',
        href: 'mailto:birajbuddhacharya@gmail.com',
        order: 0,
      },
      {
        id: 'cmujtxuqv0001uwjuiibkj3p1',
        label: 'GitHub',
        value: 'github.com/birajbuddhacharya',
        href: 'https://github.com/birajbuddhacharya',
        order: 1,
      },
      {
        id: 'cmujtxuqv0002uwju8x38ccxo',
        label: 'LinkedIn',
        value: 'linkedin.com/in/biraj-buddhacharya',
        href: 'https://linkedin.com/in/biraj-buddhacharya',
        order: 2,
      },
    ],
  });
  console.log('Contact links seeded');
}

async function seedProjects() {
  const projects = [
    {
      id: 'cmupohbxg000604gwbkkxts24',
      slug: 'jeevan-vigyan',
      title: 'Jeevan Vigyan',
      blurb:
        'Comprehensive Content and Volunteer Management System for a spiritual and yoga organization.',
      summary:
        'An end-to-end ERP featuring online schedule booking and a dedicated volunteer lifecycle management platform, complete with digital IDs and administrative assignment tools.',
      content: `## Background
Jeevan Vigyan is a spiritual organization focused on yoga and well-being. They required a robust infrastructure to handle their growing community operations, specifically around schedule booking and volunteer coordination.

## System Capabilities
I developed a complete Content Management System (CMS) that prominently features an advanced Volunteer Management module. The public-facing portal allows users to seamlessly register as volunteers. 

On the administrative side, the system handles approval workflows, automatically assigns volunteers to specific events and tasks, and generates digital volunteer IDs and certificates. I was additionally responsible for the ongoing maintenance and stability of the overall platform.`,
      year: '2025',
      status: ProjectStatus.ACTIVE,
      gallery: [
        'https://res.cloudinary.com/dm3mmquj1/image/upload/v1790871850/portfolio/images/ytoz1y6urb9wzwviyzbv.jpg',
      ],
      metrics: [
        { label: 'volunteer system', value: 'Digital ID' },
        { label: 'system architecture', value: 'Full CRM' },
        { label: 'task assignment', value: 'Automated' },
      ],
      live: 'https://jeevanvigyan.com',
      repo: null,
      coverImage:
        'https://res.cloudinary.com/dm3mmquj1/image/upload/v1791984238/portfolio/images/xad6sfqktfjbekxdqvhn.jpg',
      coverHeight: 220,
      coverAccent: '#D32F2F',
      coverColor: '#000000',
      tagNames: ['NextJS', 'CRM', 'ExpressJS'],
      createdAt: '2026-10-01T15:17:33.988Z',
    },
    {
      id: 'cmupo8jzg000004jx8f2j3fv8',
      slug: 'tathyanka-2',
      title: 'Tathyanka',
      blurb:
        'Analytics platform providing services, visualization, and data analysis for stock, banking, economics, and insurance sectors.',
      summary:
        'Tathyanka is an advanced analytics company focused on financial and insurance data, enabling users to analyze life and non-life insurance metrics through interactive visualizations.',
      content: `## Overview
Tathyanka is a comprehensive analytics company providing actionable insights, data visualizations, and in-depth analysis for stock, banking, economics, and insurance sectors. 

## My Role
I was responsible for architecting and building the life and non-life insurance analysis modules. By utilizing Apex Charts and Ant Design on the frontend, I developed interactive dashboards that allow stakeholders to easily parse complex financial data. The state was managed using Redux, with Next.js serving the UI and Express.js powering the backend data aggregation.`,
      year: '2025',
      status: ProjectStatus.ACTIVE,
      gallery: [],
      metrics: [
        { label: 'data points processed', value: '1M+' },
        { label: 'financial sectors covered', value: '4' },
        { label: 'visualization dashboards', value: 'Interactive' },
      ],
      live: 'https://tathyanka.org',
      repo: null,
      coverImage:
        'https://res.cloudinary.com/dm3mmquj1/image/upload/v1791984409/portfolio/images/q4haw4b9w9tn7rq4fwrv.png',
      coverHeight: 220,
      coverAccent: '#2563EB',
      coverColor: '#F8FAFC',
      tagNames: ['Analytics', 'Redux', 'NextJS'],
      createdAt: '2026-10-01T15:10:44.524Z',
    },
    {
      id: 'cmupoav9b000204gw8u9skv4h',
      slug: 'breedvision',
      title: 'BreedVision',
      blurb:
        'Computer vision model identifying dog breeds with sub-500ms latency using ResNet50 and YOLOv5.',
      summary:
        'An open-source, MIT-licensed deep learning project that classifies dog breeds using transfer learning and custom data scraping.',
      content: `## Architecture
BreedVision leverages transfer learning from a pre-trained ResNet50 architecture integrated with YOLOv5 for precise image localization. The final layers of the network were modified and retrained using a softmax activation to match the specific number of target breeds.

## Data Pipeline
Training data was entirely custom-sourced. Using the Google Image Search API, thousands of dog images were programmatically scraped, cleaned, and labeled to build a robust training dataset capable of high-accuracy predictions under a strict latency budget.`,
      year: '2024',
      status: ProjectStatus.ACTIVE,
      gallery: [],
      metrics: [
        { label: 'inference latency', value: '< 500ms' },
        { label: 'scraped dataset', value: 'Custom' },
        { label: 'open source license', value: 'MIT' },
      ],
      live: null,
      repo: 'https://github.com/birajbuddhacharya/breedvision',
      coverImage: null,
      coverHeight: 200,
      coverAccent: '#F59E0B',
      coverColor: '#78350F',
      tagNames: ['PyTorch', 'CV', 'ML', 'Data Processing'],
      createdAt: '2026-10-01T15:12:32.447Z',
    },
    {
      id: 'cmupoebtm000504gw1p973h5w',
      slug: 'eventify',
      title: 'Eventify',
      blurb:
        'Dynamic event management system featuring RAG-based AI search, digital ticketing, and role-based access.',
      summary:
        'A comprehensive full-stack solution built for a Rotaract club, enabling seamless event posting, AI-powered query resolution, and secure online payments.',
      content: `## Core Features
Eventify streamlines event operations from discovery to ticket verification. The platform includes a RAG-powered chatbot utilizing FAISS and the Google Gemini API to instantly answer user questions about event details. 

## Ticketing & Admin
Users can seamlessly book tickets online through the Khalti payment gateway, receiving digital tickets. On the management side, the system provides a robust administrative dashboard featuring Framer Motion animations. It incorporates a dynamic role-based access control system, ensuring branch clubs can manage their specific resources while super admins maintain global oversight.`,
      year: '2024',
      status: ProjectStatus.ACTIVE,
      gallery: [],
      metrics: [
        { label: 'payment gateway', value: 'Khalti' },
        { label: 'integrated chatbot', value: 'RAG' },
        { label: 'admin permissions', value: 'Role-based' },
      ],
      live: null,
      repo: 'https://github.com/birajbuddhacharya/eventify',
      coverImage:
        'https://res.cloudinary.com/dm3mmquj1/image/upload/v1792039318/portfolio/images/mfvmheq927aeflrac8qg.jpg',
      coverHeight: 240,
      coverAccent: '#8B5CF6',
      coverColor: '#1C1917',
      tagNames: ['NextJS', 'RAG', 'Flask', 'Khalti'],
      createdAt: '2026-10-01T15:15:13.882Z',
    },
    {
      id: 'cmulevdiv000004js68qba60m',
      slug: 'riskvision',
      title: 'RiskVision',
      blurb:
        'Predictive ML model with 80%+ accuracy for assessing stroke and heart disease risk from clinical data.',
      summary:
        'RiskVision predicts stroke and heart disease risk using clinical features. The model was trained on public health datasets and achieves over 80% accuracy on held-out test data.',
      content: `## Overview
RiskVision is an advanced machine learning project designed to evaluate and predict individual health risks for chronic conditions, specifically focusing on **stroke and heart disease assessment**. Built with a strong emphasis on preventative healthcare and data-driven insights, the model achieves over **80% predictive accuracy** by analyzing crucial clinical parameters and lifestyle indicators.

## Key Features
- **High-Accuracy Predictions:** Implements robust classification algorithms to forecast the likelihood of stroke and cardiovascular diseases with an accuracy rate exceeding 80%.
- **Data Preprocessing & EDA:** Utilizes comprehensive exploratory data analysis and rigorous cleaning pipelines to handle healthcare datasets effectively.
- **Feature Engineering:** Extracts and optimizes critical health indicators to enhance model sensitivity and specificity in clinical risk estimation.

## Tech Stack
- **Language:** Python
- **Libraries/Frameworks:** Scikit-Learn, Pandas, NumPy, Matplotlib / Seaborn

## Impact & Use Case
RiskVision bridges the gap between raw medical data and preventative action, serving as an accessible decision-support prototype for early risk identification and personalized health monitoring.`,
      year: '2024',
      status: ProjectStatus.ACTIVE,
      gallery: [
        'https://res.cloudinary.com/dm3mmquj1/image/upload/v1792039719/portfolio/images/rhcmuh5bovdaykybzu5e.png',
        'https://res.cloudinary.com/dm3mmquj1/image/upload/v1792039774/portfolio/images/jkxe8z4mszhcd0abnvfg.jpg',
      ],
      metrics: [],
      live: null,
      repo: 'https://github.com/BirajBuddhacharya/RiskVision',
      coverImage:
        'https://res.cloudinary.com/dm3mmquj1/image/upload/v1792039736/portfolio/images/pjjih1lgduuum3pdjcmc.jpg',
      coverHeight: 260,
      coverAccent: '#FF6B6B',
      coverColor: '#141418',
      tagNames: ['ML', 'ScikitLearn', 'Data Processing'],
      createdAt: '2026-09-28T15:37:28.375Z',
    },
    {
      id: 'cmupoadz7000104gwutw7y6gf',
      slug: 'kamana-ai',
      title: 'Kamana AI',
      blurb:
        'Automated grievance handling agent with RAG capabilities and automated banking actions.',
      summary:
        'An AI agent designed for customer support that automates ticket creation and handles banking actions like balance checks and KYC verification through vector search and company data scraping.',
      content: `## Problem
Bank customer support teams face high volumes of routine grievances, leading to delayed response times and manual ticketing overhead.

## Solution
Kamana AI acts as a sophisticated frontline agent. It uses Selenium for automatic company data scraping and Milvus for vectorizing the knowledge base. Using a local Gemma 4 26B model via Llama.cpp alongside LangGraph for agentic workflows, the system accurately handles user queries, automatically executes banking functions (account balance, KYC details, blocking), and intelligently generates support tickets when human intervention is required.`,
      year: '2026',
      status: ProjectStatus.ARCHIVED,
      gallery: [
        'https://dummyimage.com/600x400/06B6D4/fff',
        'https://dummyimage.com/600x400/083344/fff',
      ],
      metrics: [
        { label: 'document retrieval', value: 'RAG' },
        { label: 'parameter local model', value: '26B' },
        { label: 'ticket routing', value: 'Automated' },
      ],
      live: 'https://kamana.ai',
      repo: null,
      coverImage: null,
      coverHeight: 240,
      coverAccent: '#06B6D4',
      coverColor: '#164E63',
      tagNames: [],
      createdAt: '2026-10-01T15:12:10.051Z',
    },
    {
      id: 'cmupo9g46000004gwniqvechd',
      slug: 'tathyanka-ai',
      title: 'Tathyanka AI',
      blurb:
        'AI-powered data analysis tool converting CSV, Excel, and internal data into actionable insights.',
      summary:
        "An intelligent chatbot and analytics layer built on top of Tathyanka's core data, utilizing LangChain and HuggingFace to turn raw datasets into natural language insights.",
      content: `## The Core Idea
Tathyanka AI takes the complexity out of data analysis by allowing users to interact with their datasets using natural language. 

## Implementation
Built as a core research and development project, the system ingests CSV, Excel, or internal proprietary data and processes it through an LLM pipeline powered by LangChain and HuggingFace models. The resulting insights are then automatically mapped to Apex Charts for dynamic visualization. The system is currently internal and actively being optimized for public release.`,
      year: '2025',
      status: ProjectStatus.ARCHIVED,
      gallery: [
        'https://dummyimage.com/600x400/4F46E5/fff',
        'https://dummyimage.com/600x400/312E81/fff',
      ],
      metrics: [
        { label: 'query capability', value: 'NL→SQL' },
        { label: 'chart generation', value: 'Automated' },
        { label: 'file format support', value: 'Multiple' },
      ],
      live: null,
      repo: null,
      coverImage: null,
      coverHeight: 220,
      coverAccent: '#4F46E5',
      coverColor: '#0F172A',
      tagNames: [],
      createdAt: '2026-10-01T15:11:26.166Z',
    },
  ];

  for (const project of projects) {
    const { tagNames, createdAt, ...rest } = project;
    await prisma.project.upsert({
      where: { slug: project.slug },
      create: {
        ...rest,
        tags: tagConnect(tagNames),
        createdAt: new Date(createdAt),
      },
      update: {},
    });
  }
  console.log('Projects seeded');
}

async function seedBlogPosts() {
  const posts = [
    {
      id: 'cmule1h1t000104l3ijbu4woy',
      slug: 'e-governance-in-nepal-what-actually-ships',
      title: 'E-governance in Nepal: what actually ships',
      excerpt:
        'Notes from building government-facing platforms in a low-bandwidth, high-friction environment.',
      content: `Government software has different constraints than consumer software. The users are not optional, the network is not fast, and the failure mode is someone not getting a service they are entitled to.

## The bandwidth floor

A lot of e-governance work assumes a connection it will not get. Designing for a 3G tail changes real decisions:

- Server-render the critical path; ship interactivity after
- Budget pages in kilobytes, not megabytes
- Make every form survive a dropped connection mid-submit

## Identity is the hard part

Authentication is where most of these projects stall. Citizens have inconsistent documentation, names transliterate differently across systems, and duplicate records are the norm rather than the exception.

> Every reconciliation rule you add quietly decides who gets locked out. That is a policy decision wearing an engineering costume.

## What actually ships

The projects that land share a pattern: narrow scope, one workflow end to end, and an offline fallback that staff genuinely use. The ones that stall try to digitise an entire department at once.`,
      status: BlogStatus.DRAFT,
      coverImage: null,
      publishedAt: new Date('2026-09-28T00:00:00.000Z'),
      createdAt: new Date('2026-09-28T15:14:13.265Z'),
      tagNames: [] as string[],
    },
  ];

  for (const post of posts) {
    const { tagNames, ...rest } = post;
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      create: {
        ...rest,
        tags: tagConnect(tagNames),
      },
      update: {},
    });
  }
  console.log('Blog posts seeded');
}

async function main() {
  await seedUsers();
  await seedProfile();
  await seedTags();
  await seedGallery();
  await seedResumeItems();
  await seedContactLinks();
  await seedProjects();
  await seedBlogPosts();
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
