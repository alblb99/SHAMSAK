import { ComingSoon } from '@/components/coming-soon';

export default function CategoriesScreen() {
  return (
    <ComingSoon
      title="التصنيفات"
      description="تصفح الألواح الشمسية والبطاريات والإنفرترات والأنظمة المتكاملة وخدمات التركيب."
      icon={{ ios: 'square.grid.2x2.fill', android: 'grid_view' }}
    />
  );
}
