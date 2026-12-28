import { Code2, ShieldCheck, Users, Zap } from "lucide-react";
import { Link } from "react-router-dom";
export default function AuthLayout({children}) {
 return <main className="auth-page">
  <section className="auth-visual">
   <Link to="/" className="auth-brand"><span className="auth-brand-mark"><Code2 size={21}/></span> SHNOOR <small>BETA</small></Link>
   <div className="auth-visual-content">
    <div className="auth-eyebrow"><i/> BUILT FOR PEOPLE WHO BUILD</div>
    <h1>One space.<br/><em>Infinite</em> possibilities.</h1>
    <p>Bring your code, your team, and your ideas together. Build better things, together.</p>
    <div className="auth-feature-list">
     <div><span><Zap size={17}/></span><p><strong>Stay in your flow</strong><small>Everything you need, in one workspace.</small></p></div>
     <div><span><Users size={17}/></span><p><strong>Build together</strong><small>Collaborate with your team in real time.</small></p></div>
     <div><span><ShieldCheck size={17}/></span><p><strong>Your work, organized</strong><small>Projects and activity in one clear view.</small></p></div>
    </div>
   </div>
   <div className="auth-visual-footer"><span>© 2026 SHNOOR</span><span>DESIGNED FOR DEEP WORK</span></div>
  </section>
  <section className="auth-form-side"><div className="auth-form-wrap">
   <div className="auth-mobile-brand"><span className="auth-brand-mark"><Code2 size={19}/></span> SHNOOR</div>
   {children}
   <p className="auth-legal">By continuing, you agree to SHNOOR's <a href="#terms">Terms of Service</a> and <a href="#privacy">Privacy Policy</a>.</p>
  </div><div className="auth-help">Need help? <a href="mailto:support@shnoor.dev">Contact support</a></div></section>
 </main>;
}
