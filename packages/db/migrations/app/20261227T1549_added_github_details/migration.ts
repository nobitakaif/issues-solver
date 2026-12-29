#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/5cc7262591dbfe42a2a1c4f39fcfe4a81f0ad946e0c06bbc108e778feb9490ce/contract';
import endContract from '../../snapshots/5cc7262591dbfe42a2a1c4f39fcfe4a81f0ad946e0c06bbc108e778feb9490ce/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/d8db189272adaa532c00f98c2c91fe1ca282b83d1919e0d0d646bfaff2c7d16e/contract';
import startContract from '../../snapshots/d8db189272adaa532c00f98c2c91fe1ca282b83d1919e0d0d646bfaff2c7d16e/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Installation',
        column: col('githubAvatarUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Installation',
        column: col('githubEmail', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
