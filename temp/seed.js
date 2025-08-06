"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Seeding database...');
    // Sample person images
    const personImages = [
        {
            type: 'PERSON',
            url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6',
            description: '男性模特正面全身照',
            tags: ['男性', '休闲装', '全身照'],
        },
        {
            type: 'PERSON',
            url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1',
            description: '女性模特正面全身照',
            tags: ['女性', '时尚装', '全身照'],
        },
        {
            type: 'PERSON',
            url: 'https://images.unsplash.com/photo-1488161628813-04466f872be2',
            description: '男性商务装全身照',
            tags: ['男性', '商务装', '全身照'],
        },
        {
            type: 'PERSON',
            url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330',
            description: '女性休闲装全身照',
            tags: ['女性', '休闲装', '全身照'],
        },
    ];
    // Sample garment images
    const garmentImages = [
        {
            type: 'GARMENT',
            url: 'https://images.unsplash.com/photo-1562157873-818bc0726f68',
            description: '白色T恤',
            tags: ['T恤', '白色', '休闲'],
        },
        {
            type: 'GARMENT',
            url: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633',
            description: '蓝色牛仔裤',
            tags: ['牛仔裤', '蓝色', '休闲'],
        },
        {
            type: 'GARMENT',
            url: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea',
            description: '黑色夹克',
            tags: ['夹克', '黑色', '外套'],
        },
        {
            type: 'GARMENT',
            url: 'https://images.unsplash.com/photo-1551028719-00167b16eac5',
            description: '格子衬衫',
            tags: ['衬衫', '格子', '休闲'],
        },
        {
            type: 'GARMENT',
            url: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a',
            description: '黑色连衣裙',
            tags: ['连衣裙', '黑色', '女装'],
        },
        {
            type: 'GARMENT',
            url: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105',
            description: '红色毛衣',
            tags: ['毛衣', '红色', '秋冬'],
        },
    ];
    // Clear existing sample images
    await prisma.sampleImage.deleteMany();
    // Insert person images
    for (const image of personImages) {
        await prisma.sampleImage.create({
            data: image,
        });
    }
    // Insert garment images
    for (const image of garmentImages) {
        await prisma.sampleImage.create({
            data: image,
        });
    }
    console.log(`Seeded ${personImages.length} person images and ${garmentImages.length} garment images`);
}
main()
    .then(async () => {
    await prisma.$disconnect();
})
    .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
});
