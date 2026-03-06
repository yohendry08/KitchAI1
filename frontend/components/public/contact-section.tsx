import { Clock, MapPin, Phone, Mail } from "lucide-react"
import { siteConfig } from "@/lib/site-config"

export function ContactSection() {
  return (
    <section id="contacto" className="bg-background py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-12 lg:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
            <iframe
              title="Ubicación del restaurante"
              src={siteConfig.mapEmbedUrl}
              className="h-full w-full border-0"
              loading="lazy"
            />
          </div>

          <div className="flex flex-col justify-center gap-6">
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <Clock className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground">Lunes - Domingo</p>
                <p className="text-muted-foreground">{siteConfig.openTime} - {siteConfig.closeTime}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <MapPin className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground">{siteConfig.address}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <Phone className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground">{siteConfig.contactPhone}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <Mail className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground">{siteConfig.contactEmail}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
