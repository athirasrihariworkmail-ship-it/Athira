import React, { useState } from 'react';
import { Building2, CheckCircle2, Mail, Phone, Send } from 'lucide-react';
import { LocationMap } from '../components/LocationMap.tsx';
import { submitContactInquiry } from '../lib/api.ts';
import { HotelLocation } from '../types/index.ts';

interface ContactPageProps {
  location: HotelLocation;
  onLocationUpdated: (next: HotelLocation) => void;
}

export function ContactPage({ location, onLocationUpdated }: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmittedMsg(null);
    setSubmitting(true);
    try {
      const res = await submitContactInquiry({ name, email, phone, message });
      setSubmittedMsg(res.message);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err: any) {
      setErrorMsg(err.message || 'Unable to submit your inquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Header */}
      <div className="space-y-2 max-w-2xl pb-6 border-b border-[#F6E28D]">
        <p className="text-xs font-medium text-[#8F6200]">Get in Touch</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#49352F] tracking-tight">
          Contact Athira Hotel
        </h1>
        <p className="text-sm sm:text-base text-[#765C54]">
          Questions about private dining, catering, bulk orders, or table reservations? Reach our team directly or send us a message below.
        </p>
      </div>

      {/* Contact Information Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-[#F6E28D] rounded-2xl p-6 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-full bg-[#FEF5C8] text-[#8F6200] flex items-center justify-center">
            <Building2 className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="text-xs font-medium text-[#765C54]">Company Name</p>
          <p className="font-display text-xl font-semibold text-[#49352F]">
            Athira Hotel
          </p>
          <p className="text-xs text-[#765C54]">
            Fine Dining · Takeaway · Online Delivery
          </p>
        </div>

        <a
          href="tel:7200510494"
          className="bg-white border border-[#F6E28D] rounded-2xl p-6 shadow-sm space-y-3 hover:border-[#8F6200] hover:-translate-y-0.5 transition-all block"
        >
          <div className="w-10 h-10 rounded-full bg-[#FEF5C8] text-[#8F6200] flex items-center justify-center">
            <Phone className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="text-xs font-medium text-[#765C54]">
            Phone Number (Click to Call)
          </p>
          <p className="font-display text-xl font-semibold text-[#8F6200] tabular-nums">
            7200510494
          </p>
          <p className="text-xs text-[#765C54]">
            Daily support · 7:30 AM – 10:30 PM
          </p>
        </a>

        <a
          href="mailto:athira77@gmail.com"
          className="bg-white border border-[#F6E28D] rounded-2xl p-6 shadow-sm space-y-3 hover:border-[#8F6200] hover:-translate-y-0.5 transition-all block"
        >
          <div className="w-10 h-10 rounded-full bg-[#FEF5C8] text-[#8F6200] flex items-center justify-center">
            <Mail className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="text-xs font-medium text-[#765C54]">
            Email Address (Click to Email)
          </p>
          <p className="font-display text-xl font-semibold text-[#8F6200] break-all">
            athira77@gmail.com
          </p>
          <p className="text-xs text-[#765C54]">
            Catering &amp; hospitality inquiries
          </p>
        </a>
      </div>

      {/* Contact Form + Configurable Google Maps Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-[#F6E28D] rounded-2xl p-6 sm:p-8 shadow-sm space-y-5"
        >
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-semibold text-[#49352F]">
              Send Us a Message
            </h2>
            <p className="text-xs text-[#765C54]">
              All inquiries are recorded in our guest desk system for prompt follow-up.
            </p>
          </div>

          <div>
            <label
              htmlFor="contact-name"
              className="block text-xs font-medium text-[#49352F] mb-1.5"
            >
              Name *
            </label>
            <input
              id="contact-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl border border-[#F6E28D] bg-[#FFFDF9] text-sm text-[#49352F] focus:outline-2 focus:outline-[#8F6200]"
            />
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="block text-xs font-medium text-[#49352F] mb-1.5"
            >
              Email *
            </label>
            <input
              id="contact-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl border border-[#F6E28D] bg-[#FFFDF9] text-sm text-[#49352F] focus:outline-2 focus:outline-[#8F6200]"
            />
          </div>

          <div>
            <label
              htmlFor="contact-phone"
              className="block text-xs font-medium text-[#49352F] mb-1.5"
            >
              Phone *
            </label>
            <input
              id="contact-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit mobile number"
              className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl border border-[#F6E28D] bg-[#FFFDF9] text-sm text-[#49352F] tabular-nums focus:outline-2 focus:outline-[#8F6200]"
            />
          </div>

          <div>
            <label
              htmlFor="contact-message"
              className="block text-xs font-medium text-[#49352F] mb-1.5"
            >
              Message *
            </label>
            <textarea
              id="contact-message"
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How can Athira Hotel assist you?"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#F6E28D] bg-[#FFFDF9] text-sm text-[#49352F] focus:outline-2 focus:outline-[#8F6200]"
            />
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-800">
              {errorMsg}
            </div>
          )}

          {submittedMsg && (
            <div className="rounded-xl bg-[#FEF5C8] border border-[#D4A12A] px-4 py-3 text-xs text-[#49352F] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#8F6200] shrink-0" />
              <span>{submittedMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 min-h-[44px] rounded-full bg-[#8F6200] text-white text-sm font-medium hover:bg-[#744E00] disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>{submitting ? 'Sending...' : 'Send Message'}</span>
          </button>
        </form>

        <div className="lg:col-span-7">
          <LocationMap
            location={location}
            onLocationUpdated={onLocationUpdated}
          />
        </div>
      </div>
    </div>
  );
}
