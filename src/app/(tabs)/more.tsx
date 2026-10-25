import { ComingSoon } from '@/components/coming-soon';

export default function MoreScreen() {
  return (
    <ComingSoon
      title="المزيد"
      description="الحساب والإعدادات والدعم ومعلومات عن شمسك."
      icon={{ ios: 'ellipsis.circle.fill', android: 'more_horiz' }}
    />
  );
}
