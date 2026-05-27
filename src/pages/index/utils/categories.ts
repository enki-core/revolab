export const CATEGORIES = [
  { id: 'favorites', label: 'المفضلة' },
  { id: 'Day-tools', label: 'الأدوات' },
  { id: 'Security', label: 'الأمن السيبراني' },
  { id: 'MediaTools', label: 'التواصل الاجتماعي' },
  { id: 'convert', label: 'المحولات' },
  { id: 'Network', label: 'الشبكات' },
  { id: 'games', label: 'مركز الألعاب' },
  { id: 'about-us', label: 'من نحن' }
];

export const getCategoryColor = (catId: string) => {
  switch (catId) {
    case 'favorites': return '#eab308';
    case 'Day-tools': return '#6366f1'; case 'Security': return '#10b981';
    case 'MediaTools': return '#ef4444'; case 'convert': return '#f59e0b';
    case 'Network': return '#06b6d4'; case 'games': return '#8b5cf6';
    default: return '#6C63FF';
  }
};