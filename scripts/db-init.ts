import { getDb } from "../src/lib/db";
import { seedDatabase } from "../src/lib/seed";

getDb();
seedDatabase();
console.log("数据库迁移与初始资源导入完成。");
