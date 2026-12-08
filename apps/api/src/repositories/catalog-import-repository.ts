import {
  prisma,
  type CatalogImport,
  type CatalogImportStatus,
  type Prisma,
} from '@e-fruit/db';

export class CatalogImportRepository {
  async create(data: {
    filename: string;
    status?: CatalogImportStatus;
  }): Promise<CatalogImport> {
    return prisma.catalogImport.create({
      data: {
        filename: data.filename,
        status: data.status ?? 'PENDING',
      },
    });
  }

  async update(
    id: string,
    data: Prisma.CatalogImportUpdateInput,
  ): Promise<CatalogImport> {
    return prisma.catalogImport.update({ where: { id }, data });
  }
}

export const catalogImportRepository = new CatalogImportRepository();
