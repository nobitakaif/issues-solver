#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/30f89b4ffd88699992ea812975a7b8d68981c1d32c98319d1ad639cb20972c93/contract';
import startContract from '../../snapshots/30f89b4ffd88699992ea812975a7b8d68981c1d32c98319d1ad639cb20972c93/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/6a3737db3b16d0ce1fe4487b4d42a2ea1564cd016805b11df53dca03d2a3b3a5/contract';
import endContract from '../../snapshots/6a3737db3b16d0ce1fe4487b4d42a2ea1564cd016805b11df53dca03d2a3b3a5/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('emailVerified', 'bool', {
          notNull: true,
          default: lit(false),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('passwordHash', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.dropNotNull({ schema: 'public', table: 'User', column: 'googleId' }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
