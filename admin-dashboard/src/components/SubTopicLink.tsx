import { Link } from 'react-router-dom';

// SubTopicLink component
// CHANGED: text-gray-200 -> text-brand-main
// CHANGED: hover:text-white -> hover:text-brand-dark
const SubTopicLink = ({ to, text }) => (
  <Link to={to} className="block mt-2 text-lg text-brand-main hover:text-brand-dark hover:underline">
    {text}
  </Link>
);

export default SubTopicLink;
