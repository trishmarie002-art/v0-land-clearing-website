"use client"

import { useState, useRef } from "react"
import Script from "next/script"
import { Phone, Mail, MapPin, Clock, CheckCircle, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { trackLeadEvent } from "@/components/lead-tracking"

const services = [
  "Land Clearing",
  "Dirt Work & Grading",
  "Excavation",
  "Hauling Services",
  "Lot Preparation",
  "Fence Line Clearing",
  "Brush Removal",
  "Concrete Removal",
  "Rock Removal",
  "Junk Removal",
  "Hoarding Cleanouts",
  "Demolition",
  "Other",
]

export function Contact({ hideProjectQuestions = false }: { hideProjectQuestions?: boolean } = {}) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    zipCode: "",
    service: "",
    message: "",
    projectSize: "",
    timeframe: "",
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [formError, setFormError] = useState("")
  const [hubNotice, setHubNotice] = useState("")

  const challenge = useRef<HTMLDivElement>(null)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setFormError("")
    setHubNotice("")

    try {
      const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_KEY || ""

      
      const submitData = {
        access_key: accessKey,
        subject: `New Quote Request from ${formData.name} - ${formData.service}`,
        from_name: "Jay's Land Clearing Website",
        name: formData.name,
        email: formData.email || "Not provided",
        phone: formData.phone,
        zip_code: formData.zipCode || "Not provided",
        service: formData.service,
        message: formData.message || "No additional details",
        project_size: formData.projectSize || "Not specified",
        preferred_timeframe: formData.timeframe || "Not specified",
        form_source: "Full Contact Form",
        landing_page: window.location.pathname,
        utm_source: new URLSearchParams(window.location.search).get("utm_source")?.slice(0, 100) || "Not specified",
        utm_campaign: new URLSearchParams(window.location.search).get("utm_campaign")?.slice(0, 100) || "Not specified",
      }

      let hubAccepted = false
      try {
        const ts = (window as unknown as { turnstile?: { render: (el: HTMLElement, opts: Record<string, unknown>) => string; execute: (id: string) => void; remove: (id: string) => void } }).turnstile
        if (!ts || !challenge.current) throw new Error("Spam protection not ready")
        let widget: string | undefined
        let timer: ReturnType<typeof setTimeout> | undefined
        try {
          const token = await new Promise<string>((resolve, reject) => {
            timer = setTimeout(() => reject(new Error("Verification timed out")), 25000)
            widget = ts.render(challenge.current!, { sitekey: "0x4AAAAAAHDf8_FQRpfL444j", execution: "execute", appearance: "interaction-only", callback: resolve, "error-callback": () => reject(new Error("Verification failed")), "expired-callback": () => reject(new Error("Verification expired")) })
            ts.execute(widget)
          })
          const { access_key, ...lead } = submitData
          const hub = await fetch("https://leads.jayswebdesignservices.com/api/submit/jays-dirtwork", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...lead, email: formData.email, "cf-turnstile-response": token }) })
          const result = await hub.json()
          hubAccepted = hub.ok && result.ok === true
          if (!hubAccepted) throw new Error(result.error || `Lead Hub HTTP ${hub.status}`)
        } finally {
          if (timer) clearTimeout(timer)
          if (widget !== undefined) ts.remove(widget)
        }
      } catch (error) { console.warn("Lead Hub unavailable; using existing quote provider", error); setHubNotice(error instanceof Error ? error.message : "Connection failed") }
      if (!hubAccepted && !accessKey) throw new Error("Quote form configuration missing")
      const response = hubAccepted ? null : await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(submitData),
      })

      const result = response ? await response.json() : { success: true }

      if (result.success) {
        trackLeadEvent("lead_form_submit_success", { service: formData.service || "Other", form_location: "full_contact_form" })
        setSubmitted(true)
        setFormData({
          name: "",
          email: "",
          phone: "",
          zipCode: "",
          service: "",
          message: "",
          projectSize: "",
          timeframe: "",
        })
      } else {
        throw new Error("Form provider rejected submission")
      }
    } catch (error) {
      console.error("Quote form could not be submitted", error)
      trackLeadEvent("lead_form_submit_error", { form_location: "full_contact_form" })
      setFormError("We could not send your request. Please call (210) 891-4174 or text us your project details instead.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  return (
    <section id="contact" className="py-20 md:py-28 bg-background">
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" />
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16 animate-on-scroll fade-in">
          <span className="inline-block px-4 py-1 bg-primary/10 text-primary text-sm font-semibold rounded-full mb-4 uppercase tracking-wider">
            Get In Touch
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 font-[family-name:var(--font-display)] uppercase text-balance">
            Ready to <span className="text-primary">Transform</span> Your Property?
          </h2>
          <p className="text-foreground/70 max-w-2xl mx-auto text-lg">
            Tell us about your property and request a free, no-obligation project estimate.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-10 max-w-5xl mx-auto">
          {/* Contact Form - Left Side */}
          <div className="order-2 lg:order-1 min-w-0">
            <div className="bg-card border border-border rounded-xl p-4 sm:p-5 md:p-6 animate-on-scroll fade-in">
              <h3 className="text-lg sm:text-xl font-bold mb-4 sm:mb-6 font-[family-name:var(--font-display)] uppercase">
                Request Your Free Quote
              </h3>

              {submitted ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8 text-green-500" />
                  </div>
                  <h4 className="text-xl font-bold text-foreground mb-2">Message Sent Successfully!</h4>
                  {hubNotice && <p className="text-sm text-amber-500">Backup delivery used. Lead Hub: {hubNotice}</p>}
                  <p className="text-foreground/70 mb-6">
                    Thank you for contacting us. We&apos;ll reach out using the contact information you provided.
                  </p>
                  <Button 
                    onClick={() => setSubmitted(false)}
                    variant="outline"
                    className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                  >
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
                  {formError && (
                    <div role="alert" className="rounded-lg border border-red-500/50 bg-red-500/10 p-4 text-sm">
                      <p>{formError}</p>
                      {hubNotice && <p className="text-sm">Lead Hub: {hubNotice}</p>}
                      <div className="mt-2 flex gap-4 font-semibold">
                        <a href="tel:+12108914174" className="underline">Call now</a>
                        <a href="sms:+12108914174" className="underline">Text us</a>
                      </div>
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div>
                      <label htmlFor="name" className="block text-xs sm:text-sm font-medium text-foreground/80 mb-1.5 sm:mb-2">
                        Full Name *
                      </label>
                      <input 
                        id="name"
                        name="name" 
                        required 
                        placeholder="John Doe"
                        value={formData.name} 
                        onChange={handleChange}
                        className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg bg-secondary border border-border text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all text-sm sm:text-base"
                      />
                    </div>
                    <div>
                      <label htmlFor="phone" className="block text-xs sm:text-sm font-medium text-foreground/80 mb-1.5 sm:mb-2">
                        Phone Number *
                      </label>
                      <input 
                        id="phone"
                        name="phone" 
                        type="tel"
                        required 
                        placeholder="(210) 555-0123"
                        value={formData.phone} 
                        onChange={handleChange}
                        className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg bg-secondary border border-border text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all text-sm sm:text-base"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-xs sm:text-sm font-medium text-foreground/80 mb-1.5 sm:mb-2">
                      Email Address (optional)
                    </label>
                    <input 
                      id="email"
                      name="email" 
                      type="email"
                      placeholder="john@example.com"
                      value={formData.email} 
                      onChange={handleChange}
                      className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg bg-secondary border border-border text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all text-sm sm:text-base"
                    />
                  </div>

                  <div>
                    <label htmlFor="zipCode" className="block text-xs sm:text-sm font-medium text-foreground/80 mb-1.5 sm:mb-2">
                      Zip Code (optional)
                    </label>
                    <input 
                      id="zipCode"
                      name="zipCode" 
                      placeholder="78201"
                      value={formData.zipCode} 
                      onChange={handleChange}
                      className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg bg-secondary border border-border text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all text-sm sm:text-base"
                    />
                  </div>

                  <div>
                    <label htmlFor="service" className="block text-xs sm:text-sm font-medium text-foreground/80 mb-1.5 sm:mb-2">
                      Service Needed *
                    </label>
                    <select 
                      id="service"
                      name="service" 
                      required
                      value={formData.service} 
                      onChange={handleChange}
                      className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg bg-secondary border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all appearance-none cursor-pointer text-sm sm:text-base"
                    >
                      <option value="" className="text-foreground/40">Select a service...</option>
                      {services.map((s) => (
                        <option key={s} value={s} className="text-foreground bg-secondary">{s}</option>
                      ))}
                    </select>
                  </div>

                  {!hideProjectQuestions && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div>
                      <label htmlFor="projectSize" className="block text-xs sm:text-sm font-medium text-foreground/80 mb-1.5">Approximate project size (optional)</label>
                      <select id="projectSize" name="projectSize" value={formData.projectSize} onChange={handleChange} className="w-full px-3 sm:px-4 py-3 rounded-lg bg-secondary border border-border text-foreground">
                        <option value="">Choose a size</option>
                        <option value="Under half an acre">Under ½ acre</option>
                        <option value="Half to one acre">½–1 acre</option>
                        <option value="1–5 acres">1–5 acres</option>
                        <option value="5–20 acres">5–20 acres</option>
                        <option value="Over 20 acres">20+ acres</option>
                        <option value="Not sure / not acreage-based">Not sure / other</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="timeframe" className="block text-xs sm:text-sm font-medium text-foreground/80 mb-1.5">Desired timeframe (optional)</label>
                      <select id="timeframe" name="timeframe" value={formData.timeframe} onChange={handleChange} className="w-full px-3 sm:px-4 py-3 rounded-lg bg-secondary border border-border text-foreground">
                        <option value="">Choose a timeframe</option>
                        <option value="As soon as possible">As soon as possible</option>
                        <option value="Within a month">Within a month</option>
                        <option value="1–3 months">1–3 months</option>
                        <option value="Just planning">Just planning</option>
                      </select>
                    </div>
                  </div>

                  )}

                  <div>
                    <label htmlFor="message" className="block text-xs sm:text-sm font-medium text-foreground/80 mb-1.5 sm:mb-2">
                      Project Details
                    </label>
                    <textarea 
                      id="message"
                      name="message" 
                      rows={3}
                      placeholder="Tell us about your project: property size, specific needs, timeline, etc."
                      value={formData.message} 
                      onChange={handleChange}
                      className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg bg-secondary border border-border text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all resize-none text-sm sm:text-base"
                    />
                  </div>

                  <div ref={challenge} />
                  <Button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 py-4 sm:py-6 text-base sm:text-lg font-bold uppercase tracking-wide transition-all hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                        Sending...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        <Send className="w-4 h-4 sm:w-5 sm:h-5" />
                        Get Your Free Quote
                      </span>
                    )}
                  </Button>

                  <p className="text-center text-foreground/50 text-xs sm:text-sm">
                    We respect your privacy. Your information will never be shared.
                  </p>

                  {/* SMS Photos Button */}
                  <a
                    href="sms:2108914174?body=Hi, I'd like to send photos of my property for a quote."
                    className="flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 w-full py-2.5 sm:py-3 px-3 sm:px-4 rounded-lg border-2 border-dashed border-primary/50 text-primary hover:bg-primary/10 transition-all text-xs sm:text-sm font-medium text-center"
                  >
                    <Phone className="w-4 h-4 shrink-0" />
                    <span>Click here to text project photos directly</span>
                  </a>
                </form>
              )}
            </div>
          </div>

          {/* Contact Info Sidebar - Right Side */}
          <div className="order-1 lg:order-2 space-y-6">
            {/* Contact Info Card */}
            <div className="bg-card border border-border rounded-xl p-5 animate-on-scroll fade-in">
              <h3 className="text-lg font-bold mb-4 font-[family-name:var(--font-display)] uppercase">
                Contact Information
              </h3>
              <div className="space-y-3">
                <a 
                  href="tel:+12108914174" 
                  className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 hover:bg-primary/10 transition-all group"
                >
                  <div className="w-9 h-9 bg-primary rounded-full flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4 text-primary-foreground" />
                  </div>
                  <div>
                    <p className="text-xs text-foreground/60">Call Us Now</p>
                    <p className="font-semibold text-foreground group-hover:text-primary transition-colors text-sm">(210) 891-4174</p>
                  </div>
                </a>
                
                <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
                  <div className="w-9 h-9 bg-primary rounded-full flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4 text-primary-foreground" />
                  </div>
                  <div>
                    <p className="text-xs text-foreground/60">Email Us</p>
                    <p className="font-semibold text-foreground group-hover:text-primary transition-colors text-xs break-all">jayslandclearingservices@gmail.com</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
                  <div className="w-9 h-9 bg-primary rounded-full flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-primary-foreground" />
                  </div>
                  <div>
                    <p className="text-xs text-foreground/60">Service Area</p>
                    <p className="font-semibold text-foreground text-sm">San Antonio, TX & Surrounding</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
                  <div className="w-9 h-9 bg-primary rounded-full flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4 text-primary-foreground" />
                  </div>
                  <div>
                    <p className="text-xs text-foreground/60">Business Hours</p>
                    <p className="font-semibold text-foreground text-sm">Mon - Sat: 7AM - 6PM</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Why Choose Us */}
            <div className="bg-card border border-border rounded-xl p-5 animate-on-scroll fade-in">
              <h3 className="text-lg font-bold mb-4 font-[family-name:var(--font-display)] uppercase">
                Why Choose Us
              </h3>
              <ul className="space-y-3">
                {[
                  "Free, no-obligation estimates",
                  "Fast response times",
                  "Competitive pricing",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-foreground/80">
                    <CheckCircle className="w-5 h-5 text-primary shrink-0" />
                    <span className="text-sm">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
