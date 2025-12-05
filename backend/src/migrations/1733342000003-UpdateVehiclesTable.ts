import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableForeignKey,
} from 'typeorm';

export class UpdateVehiclesTable1733342000003 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add model_id column
    await queryRunner.addColumn(
      'vehicles',
      new TableColumn({
        name: 'model_id',
        type: 'uuid',
        isNullable: true, // Temporarily nullable for migration
      }),
    );

    // Drop old columns
    await queryRunner.dropColumn('vehicles', 'modelo');
    await queryRunner.dropColumn('vehicles', 'marca');

    // Add foreign key
    await queryRunner.createForeignKey(
      'vehicles',
      new TableForeignKey({
        columnNames: ['model_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'models',
        onDelete: 'RESTRICT',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign key
    const table = await queryRunner.getTable('vehicles');
    const foreignKey = table!.foreignKeys.find(
      (fk) => fk.columnNames.indexOf('model_id') !== -1,
    );
    if (foreignKey) {
      await queryRunner.dropForeignKey('vehicles', foreignKey);
    }

    // Drop model_id column
    await queryRunner.dropColumn('vehicles', 'model_id');

    // Re-add old columns
    await queryRunner.addColumn(
      'vehicles',
      new TableColumn({
        name: 'modelo',
        type: 'varchar',
        length: '100',
      }),
    );

    await queryRunner.addColumn(
      'vehicles',
      new TableColumn({
        name: 'marca',
        type: 'varchar',
        length: '50',
      }),
    );
  }
}
