// Placeholder content inspired by the reference template

export default function AboutPage() {
  return (
    <div className="bg-white">
      {/* Section 1: Introduction */}
      <section className="py-20 px-4 text-center">
        <h1 className="text-5xl font-heading font-bold text-template-secondary">
          About EduSafe
        </h1>
        <p className="mt-4 text-lg text-gray-600 max-w-3xl mx-auto">
          EduSafe is a platform dedicated to revolutionizing disaster preparedness in educational institutions. We believe that with proactive planning, accessible education, and modern technology, we can build a safer, more resilient future for students and staff everywhere.
        </p>
      </section>

      {/* Section 2: Mission and Vision */}
      <section className="py-20 px-4 bg-template-light">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div data-aos="fade-right">
              <h2 className="text-4xl font-heading font-bold text-template-primary mb-4">Our Shield Against the Storm</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                Our team of experts, educators, and developers work tirelessly to provide comprehensive support before, during, and after a crisis strikes. We are committed to empowering schools with the tools and knowledge they need to protect their communities.
              </p>
              <p className="text-gray-700 leading-relaxed">
                From interactive learning modules to realistic drill simulations, every feature is designed with one goal in mind: to save lives and minimize the impact of disasters.
              </p>
            </div>
            <div className="space-y-8" data-aos="fade-left">
              <div className="p-6 bg-white rounded-lg shadow-md">
                <h3 className="text-2xl font-heading font-semibold text-template-secondary">Our Mission</h3>
                <p className="mt-2 text-gray-600">
                  To save lives, alleviate suffering, and protect the dignity of students and staff during emergencies and disasters through education and preparation.
                </p>
              </div>
              <div className="p-6 bg-white rounded-lg shadow-md">
                <h3 className="text-2xl font-heading font-semibold text-template-secondary">Our Vision</h3>
                <p className="mt-2 text-gray-600">
                  A world where every educational institution is fully prepared for, and resilient to, the impacts of any disaster.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
