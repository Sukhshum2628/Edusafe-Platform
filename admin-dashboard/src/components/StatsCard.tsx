import CountUp from 'react-countup';

const StatsCard = ({ icon, title, value, theme = 'light' }) => {
  const themeClasses = {
    light: {
      icon: 'text-template-primary',
      value: 'text-template-secondary',
      title: 'text-gray-500',
    },
    dark: {
      icon: 'text-template-accent',
      value: 'text-white',
      title: 'text-gray-300',
    }
  };

  const colors = themeClasses[theme] || themeClasses.light;

  return (
    <div className="p-4 flex items-center space-x-4">
      <div className={`text-4xl ${colors.icon}`}>
        {icon}
      </div>
      <div>
        <div className={`text-3xl font-heading font-bold ${colors.value}`}>
          <CountUp end={value || 0} duration={2.5} separator="," />
        </div>
        <div className={`font-sans ${colors.title}`}>{title}</div>
      </div>
    </div>
  );
};

export default StatsCard;
