import React from 'react';
import { REVIEWS } from '../data';

export default function ReviewsSection() {
  return (
    <section className="bg-slate-50 py-20 px-6 font-sans">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-orange-500 font-bold text-xs uppercase tracking-widest block mb-2">
            Client Testimonials
          </span>
          <h2 className="text-3xl md:text-4xl font-manrope font-extrabold text-slate-900 leading-tight">
            What Our Clients Say About Ali Boss Stalls
          </h2>
          <p className="text-sm text-slate-500 mt-4 leading-relaxed">
            We deliver pure custom craftsmanship and always strive for ultimate customer satisfaction. Our average rating is <strong className="text-slate-800">4.9 / 5.0</strong> based on over 400 reviews!
          </p>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {REVIEWS.map((review) => (
            <div
              key={review.name}
              className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md hover:border-slate-200 transition-all duration-300"
            >
              <div>
                {/* Stars */}
                <div className="flex gap-1 text-amber-400 mb-4">
                  {Array.from({ length: review.stars }).map((_, i) => (
                    <span key={i} className="text-lg">★</span>
                  ))}
                </div>

                {/* Title */}
                <h4 className="font-manrope font-bold text-slate-900 text-base mb-2 leading-tight">
                  "{review.title}"
                </h4>

                {/* Content */}
                <p className="text-slate-500 text-xs leading-relaxed mb-6 font-normal">
                  {review.content}
                </p>
              </div>

              {/* Reviewer */}
              <div className="flex items-center justify-between border-t border-slate-50 pt-4 mt-auto">
                <div>
                  <span className="font-manrope font-bold text-slate-900 text-sm block">
                    {review.name}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium block mt-0.5">
                    {review.date}
                  </span>
                </div>
                <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2.5 py-1 rounded-full border border-emerald-100 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span> Verified Buyer
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
