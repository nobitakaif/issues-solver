import 'dotenv/config';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from './contract.d.js';
import contractJson from './contract.json' with { type: 'json' };

export const contract = contractFromJson<Contract>(contractJson);

export function createDB (){
   return postgres({
      contract,
      url: process.env['DATABASE_URL']!,
})};


const globalForDb = globalThis as unknown as {prisma ? : ReturnType< typeof createDB>}

export const prisma = globalForDb.prisma ?? createDB()

if(process.env.NODE_ENV != "production") globalForDb.prisma = prisma