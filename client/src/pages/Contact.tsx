import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Mail, ExternalLink, AlertCircle, Send, Check, FileText } from "lucide-react";
import { CompactBrandFooter } from "@/components/BrandFooter";

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: ""
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const savedMessages = JSON.parse(localStorage.getItem('life-lab-messages') || '[]');
    savedMessages.push({
      ...formData,
      id: crypto.randomUUID(),
      date: new Date().toISOString()
    });
    localStorage.setItem('life-lab-messages', JSON.stringify(savedMessages));
    setSubmitted(true);
    setFormData({ name: "", email: "", message: "" });
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground" data-testid="text-page-title">
          Contact
        </h1>
        <p className="text-muted-foreground mt-2">
          Get in touch or report an issue.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Quick Links */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5 text-primary" />
              Quick Links
            </CardTitle>
            <CardDescription>Reach out through your preferred channel</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <a 
              href="mailto:support@liferegulationlab.com"
              className="flex items-center gap-3 p-4 rounded-lg bg-secondary/50 hover-elevate transition-all"
              data-testid="link-email"
            >
              <Mail className="w-5 h-5 text-primary shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">Email Us</p>
                <p className="text-xs text-muted-foreground truncate">support@liferegulationlab.com</p>
              </div>
              <ExternalLink className="w-4 h-4 text-muted-foreground shrink-0" />
            </a>

            <a 
              href="https://liferegulationlab.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-4 rounded-lg bg-secondary/50 hover-elevate transition-all"
              data-testid="link-website"
            >
              <ExternalLink className="w-5 h-5 text-primary shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">Visit Website</p>
                <p className="text-xs text-muted-foreground">liferegulationlab.com</p>
              </div>
              <ExternalLink className="w-4 h-4 text-muted-foreground shrink-0" />
            </a>

            <Button 
              variant="outline" 
              className="w-full justify-start gap-3 h-auto py-4"
              onClick={() => {
                const subject = encodeURIComponent("Bug Report - Life Regulation Lab");
                const body = encodeURIComponent("Please describe the issue:\n\n\nSteps to reproduce:\n1. \n2. \n3. \n\nExpected behavior:\n\nActual behavior:\n\nDevice/Browser info:");
                window.open(`mailto:support@liferegulationlab.com?subject=${subject}&body=${body}`);
              }}
              data-testid="button-report-issue"
            >
              <AlertCircle className="w-5 h-5 text-amber-500" />
              <div className="text-left">
                <p className="font-medium text-sm">Report an Issue</p>
                <p className="text-xs text-muted-foreground">Let us know about bugs or problems</p>
              </div>
            </Button>

            <a 
              href="mailto:licensing@liferegulationlab.com"
              className="flex items-center gap-3 p-4 rounded-lg bg-secondary/50 hover-elevate transition-all"
              data-testid="link-licensing"
            >
              <FileText className="w-5 h-5 text-primary shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">Licensing Enquiries</p>
                <p className="text-xs text-muted-foreground truncate">licensing@liferegulationlab.com</p>
              </div>
              <ExternalLink className="w-4 h-4 text-muted-foreground shrink-0" />
            </a>
          </CardContent>
        </Card>

        {/* Contact Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Send className="w-5 h-5 text-primary" />
              Send a Message
            </CardTitle>
            <CardDescription>Messages are saved locally for your reference</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Your name"
                  className="h-12"
                  data-testid="input-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="your@email.com"
                  className="h-12"
                  data-testid="input-email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="How can we help?"
                  rows={4}
                  className="resize-none"
                  data-testid="input-message"
                />
              </div>
              <Button 
                type="submit" 
                className="w-full h-12"
                disabled={!formData.message.trim()}
                data-testid="button-send-message"
              >
                {submitted ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Message Saved
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Save Message
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <CompactBrandFooter />
    </div>
  );
}
