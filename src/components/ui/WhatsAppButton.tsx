import React from 'react'

export const WhatsAppButton: React.FC = () => {
  const phoneNumber = '201031069804'
  const message = 'السلام عليكم ممكن استفسر'
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contact on WhatsApp"
      style={{ borderRadius: '50%' }}
      className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-[100] flex items-center justify-center w-12 h-12 sm:w-13 sm:h-13 bg-[#25D366] text-white shadow-[0_3px_12px_rgba(0,0,0,0.2)] hover:bg-[#20bd5a] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
    >
      {/* Standard WhatsApp SVG Icon */}
      <svg
        viewBox="0 0 24 24"
        width="26"
        height="26"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12.031 2C6.512 2 2.023 6.48 2.023 11.988c0 1.954.567 3.864 1.644 5.513L2 22l4.675-1.597a9.927 9.927 0 0 0 5.356 1.579h.004c5.517 0 10.005-4.48 10.005-9.99 0-2.67-1.042-5.18-2.935-7.068A9.948 9.948 0 0 0 12.03 2zm5.787 14.283c-.247.694-1.229 1.325-1.728 1.397-.468.067-1.074.096-1.74-.117-.402-.13-9.18-3.03-3.69-8.484-.442-.588-.79-1.322-.79-2.106 0-.895.467-1.385.636-1.564.168-.18.369-.225.492-.225.124 0 .248.002.356.007.114.006.266-.043.416.318.156.375.53 1.293.576 1.386.046.094.077.203.015.326-.062.124-.093.2-.186.31-.093.11-.197.247-.281.332-.094.093-.192.195-.083.382.11.187.487.803 1.045 1.298.718.638 1.323.836 1.51.929.187.094.296.078.405-.047.11-.124.468-.545.592-.732.125-.187.25-.156.421-.094.172.063 1.09.514 1.277.608.188.093.312.14.359.218.047.078.047.452-.2 1.146z" />
      </svg>
    </a>
  )
}

