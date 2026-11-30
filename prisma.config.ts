import { definePrismaConfig } from "prisma/config";

export default definePrismaConfig({
  // Prisma 7+ requires datasource URL to be defined here, not in schema.prisma
  // Database URL should be set via DATABASE_URL environment variable
});