// AdminCard component
// CHANGED: bg-brand-dark -> bg-brand-lightest
// CHANGED: text-white -> text-brand-dark
const AdminCard = ({ icon, title, children }) => (
  <div className="bg-brand-lightest rounded-xl shadow-md overflow-hidden transform hover:-translate-y-1 transition-transform duration-300">
    <div className="p-6">
      <div className="flex items-center">
        <div className="flex-shrink-0">
          {/* Apply brand-dark color to the icon */}
          {icon}
        </div>
        <div className="ml-4">
          {/* Apply brand-dark color to the main topic title */}
          <h3 className="text-xl font-bold text-brand-dark">{title}</h3>
        </div>
      </div>
      <div className="mt-4">
        {children}
      </div>
    </div>
  </div>
);

export default AdminCard;
