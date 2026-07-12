import React, { useState } from 'react';
import { FAQS } from '../data';

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="bg-white py-20 px-6 font-sans border-t border-slate-50">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <span className="text-orange-500 font-bold text-xs uppercase tracking-widest block mb-2">
            Got Questions?
          </span>
          <h2 className="text-3xl md:text-4xl font-manrope font-extrabold text-slate-900 leading-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-slate-500 mt-3 leading-relaxed max-w-xl mx-auto">
            Find quick answers about assembly, car compatibility, durability, custom printing, and delivery options. Still have questions? Contact us directly!
          </p>
        </div>

        {/* FAQ Accordions */}
        <div className="space-y-4">
          {FAQS.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className={`border rounded-2xl transition-all duration-300 overflow-hidden ${
                  isOpen
                    ? 'border-orange-500/30 bg-orange-50/10 shadow-sm'
                    : 'border-slate-100 hover:border-slate-300 bg-white'
                }`}
              >
                {/* Header */}
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full text-left px-6 py-5 md:py-6 flex justify-between items-center gap-4 cursor-pointer focus:outline-none"
                >
                  <span className="font-manrope font-bold text-slate-900 text-sm md:text-base leading-tight">
                    {faq.question}
                  </span>
                  <span
                    className={`text-slate-400 text-xl font-light transform transition-transform duration-300 ${
                      isOpen ? 'rotate-45 text-orange-500' : ''
                    }`}
                  >
                    +
                  </span>
                </button>

                {/* Body */}
                <div
                  className={`transition-all duration-300 ease-in-out overflow-hidden ${
                    isOpen ? 'max-h-60 border-t border-slate-100/60' : 'max-h-0'
                  }`}
                >
                  <div className="px-6 py-5 text-xs md:text-sm text-slate-500 leading-relaxed font-normal">
                    {faq.answer}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
