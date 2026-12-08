import HomeClient from '@/components/HomeClient';
import { getAllBanks } from '../libs/database/db_question_banks';
import { groupBy } from '../libs/utils/groupBy';
import { Bank } from '@/types/Banks';
import { connection } from 'next/server';

// Homepage：Server Component
export default async function Home() {
  await connection();

  let banks: Bank[];
  try {
    banks = await getAllBanks(99);
  } catch (error) {
    console.error('[home] Failed to load question banks:', error);
    return (
      <section role="alert">
        <h1>暂时无法加载题库</h1>
        <p>请稍后刷新页面重试。</p>
      </section>
    );
  }

  // Group by topic
  const groupedBanks: Record<string, Bank[]> = groupBy(
    banks,
    (b) => b.topic?.trim() || '未命名题库',
  );
  // props transfer data to cliend
  return <HomeClient items={groupedBanks} />;
}
