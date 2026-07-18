import { redirect } from 'next/navigation';

export default async function DashboardCatchAll({ params }) {
  const { slug } = await params;
  const slugValue = slug?.[0];
  
  if (slugValue === 'chairperson' || slugValue === 'voter') {
    redirect(`/${slugValue}`);
  }
  
  if (slugValue === 'settings') {
    redirect('/dashboard/settings');
  }
  
  // 默认重定向到 chairperson
  redirect('/chairperson');
}