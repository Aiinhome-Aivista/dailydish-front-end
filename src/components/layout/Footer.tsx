// import { Send } from 'lucide-react';
import cookerIcon from "../../assets/cooker.svg"
import { useNavigate } from 'react-router-dom';
import BrandName from '../common/BrandName';

const LandingFooter = () => {
  const navigate = useNavigate();
  return (
    <footer className="pt-5 border-t border-brand-accent w-full">
      <div className="w-full">
        <div className="flex flex-col md:flex-row justify-between flex-wrap gap-12 mb-8 px-6 md:px-12">
          {/* Brand */}
          <div className="max-w-xs">
            <div className="flex items-center gap-2 mb-6">
              <img src={cookerIcon} alt="Bowl" className="w-8 h-8" />
              <BrandName className="text-lg" />
            </div>
            <p className="text-brand-dark text-lg leading-none font-medium">
              Personalized Dr. Foodie for recipe generator based on ingredients, cuisine preference, and nutritional value.
            </p>
          </div>

          {/* Product */}
          <div>
            <h3 className="font-bold text-brand-dark mb-4">Product</h3>
            <ul className="space-y-2 text-sm text-brand-dark">
              <li><button type="button" onClick={() => { navigate("/How-it-Works"); window.scrollTo(0, 0); }} className="hover:text-[#E85D04] transition-colors cursor-pointer">How it works</button></li>
              <li><button type="button" onClick={() => { navigate("/ai-personalization"); window.scrollTo(0, 0); }} className="hover:text-[#E85D04] transition-colors cursor-pointer">Integrations</button></li>
              <li><button type="button" onClick={() => { navigate("/about-us"); window.scrollTo(0, 0); }} className="hover:text-[#E85D04] transition-colors cursor-pointer">About Us</button></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-bold text-brand-dark mb-4">Support</h3>
            <ul className="space-y-2 text-sm text-brand-dark">
              <li><button type="button" onClick={() => { navigate("/help-center"); window.scrollTo(0, 0); }} className="hover:text-[#E85D04] transition-colors cursor-pointer">Help Center</button></li>
              <li><button type="button" onClick={() => { navigate("/faq"); window.scrollTo(0, 0); }} className="hover:text-[#E85D04] transition-colors cursor-pointer">FAQ</button></li>
              <li><button type="button" onClick={() => { navigate("/blog"); window.scrollTo(0, 0); }} className="hover:text-[#E85D04] transition-colors cursor-pointer">Community</button></li>
              <li><button type="button" onClick={() => { navigate("/contact-us"); window.scrollTo(0, 0); }} className="hover:text-[#E85D04] transition-colors cursor-pointer">Contact Us</button></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-bold text-brand-dark mb-4">Legal</h3>
            <ul className="space-y-2 text-sm text-brand-dark">
              <li><button type="button" onClick={() => { navigate("/privacy-policy"); window.scrollTo(0, 0); }} className="hover:text-[#E85D04] transition-colors cursor-pointer">Privacy Policy</button></li>
              <li><button type="button" onClick={() => { navigate("/terms-of-service"); window.scrollTo(0, 0); }} className="hover:text-[#E85D04] transition-colors cursor-pointer">Terms of Service</button></li>
              <li><button type="button" onClick={() => { navigate("/disclaimer"); window.scrollTo(0, 0); }} className="hover:text-[#E85D04] transition-colors cursor-pointer">Disclaimer</button></li>
            </ul>
          </div>

          {/* Newsletter */}
          {/* <div>
            <h4 className="font-bold text-brand-dark mb-4">Newsletter</h4>
            <p className="text-brand-dark text-sm mb-4">Weekly recipes and cooking tips</p>
            <div className="relative">
              <input
                type="email"
                placeholder="Your email"
                className="w-full pl-4 pr-12 py-3 bg-brand-light rounded text-sm text-brand-dark placeholder:text-brand-dark focus:outline-none focus:ring-1 focus:ring-brand-dark/20"
              />
              <button className="absolute right-2 top-1/2 -translate-y-1/2 bg-brand-dark text-white p-1.5 rounded hover:bg-opacity-90">
                <Send size={14} />
              </button>
            </div>
          </div> */}
        </div>

        {/* Copyright */}
        <div className="border-t border-brand-dark/20 pt-8  md:flex-row justify-center items-center gap-4 py-8 px-6 md:px-12">
          <p className="text-brand-dark/70 text-xs font-bold justify-center flex">@2026 MyDishWizard Inc. All rights reserved</p>
        </div>
      </div>
    </footer>
  );
};

export default LandingFooter;
