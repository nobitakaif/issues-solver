#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/6a3737db3b16d0ce1fe4487b4d42a2ea1564cd016805b11df53dca03d2a3b3a5/contract';
import startContract from '../../snapshots/6a3737db3b16d0ce1fe4487b4d42a2ea1564cd016805b11df53dca03d2a3b3a5/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/b468b5c99985dd5d47a2a417503afede1fad4627c79d18392f4f8b09c3de9aa8/contract';
import endContract from '../../snapshots/b468b5c99985dd5d47a2a417503afede1fad4627c79d18392f4f8b09c3de9aa8/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'User',
        column: 'avatarUrl',
        type: 'text',
        temporaryDefault: sql`''`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
