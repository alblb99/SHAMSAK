import { ComingSoon } from '@/components/coming-soon';

export default function OrdersScreen() {
  return (
    <ComingSoon
      title="الطلبات"
      description="ستجد هنا طلباتك وحالة التوصيل والتركيب."
      icon={{ ios: 'bag.fill', android: 'shopping_bag' }}
    />
  );
}
