import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const sendMessage = async (messageData) => {
  const { data } = await axios.post(`${API_URL}/contact`, messageData);
  return data;
};

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const mutation = useMutation({
    mutationFn: sendMessage,
    onSuccess: () => {
      setIsSuccess(true);
      // Clear form
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    },
    onError: (error) => {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please try again later.');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSuccess) setIsSuccess(false);
    mutation.mutate({ name, email, subject, message });
  };

  return (
    <div className="bg-template-light py-20 px-4">
      <div className="container mx-auto">
        <div className="text-center mb-10" data-aos="fade-up">
          <p className="font-semibold text-template-primary tracking-wider uppercase">Get In Touch</p>
          <h1 className="text-4xl font-heading font-bold text-template-secondary mt-2 relative inline-block">
            Contact Us
            <span className="absolute left-1/2 bottom-[-10px] transform -translate-x-1/2 h-1 w-24 bg-gradient-to-r from-template-primary to-template-accent rounded-full"></span>
          </h1>
          <p className="mt-8 text-lg text-gray-600 max-w-3xl mx-auto">
            Have questions or want to partner with us? We'd love to hear from you.
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="bg-white p-8 sm:p-12 rounded-xl shadow-lg" data-aos="fade-up" data-aos-delay="100">
            {isSuccess ? (
              <div className="text-center p-8 bg-green-100 text-green-800 rounded-lg">
                <h2 className="text-2xl font-bold font-heading">Thank You!</h2>
                <p className="mt-2">Your message has been received. We'll get back to you shortly.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">Your Name</label>
                    <input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-template-primary focus:border-template-primary" />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700">Your Email</label>
                    <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-template-primary focus:border-template-primary" />
                  </div>
                </div>
                <div>
                  <label htmlFor="subject" className="block text-sm font-medium text-gray-700">Subject</label>
                  <input type="text" id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-template-primary focus:border-template-primary" />
                </div>
                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-gray-700">Message</label>
                  <textarea id="message" value={message} onChange={(e) => setMessage(e.target.value)} rows={6} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-template-primary focus:border-template-primary" />
                </div>
                <div className="text-right">
                  <button type="submit" disabled={mutation.isPending} className="inline-flex justify-center py-3 px-6 border border-transparent shadow-sm text-base font-medium rounded-md text-white bg-template-primary hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-template-primary disabled:bg-gray-400">
                    {mutation.isPending ? 'Sending...' : 'Send Message'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
