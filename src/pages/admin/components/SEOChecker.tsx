import { useState, useMemo } from 'react';
import {
  CheckCircle, XCircle, AlertCircle, Sparkles, ChevronDown, ChevronUp,
  Type, FileText, Tags, Ruler, Heading, Image, Loader2, Wand2, Copy, Check,
} from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Progress } from '../../../components/ui/progress';
import { Badge } from '../../../components/ui/badge';
import {
  Collapsible, CollapsibleContent, CollapsibleTrigger,
} from '../../../components/ui/collapsible';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '../../../components/ui/dialog';
import { Textarea } from '../../../components/ui/textarea';
import { Label } from '../../../components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '../../../components/ui/select';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface SEOCheckResult {
  id: string;
  label: string;
  labelAr: string;
  labelFr: string;
  status: 'good' | 'warning' | 'error';
  message: string;
  messageAr: string;
  messageFr: string;
  score: number;
  maxScore: number;
  icon: React.ReactNode;
}

interface SEOAnalysis {
  score: number;
  checks: SEOCheckResult[];
}

interface BlogFormData {
  title_en: string;
  title_ar: string;
  content_en: string;
  content_ar: string;
  excerpt_en: string;
  excerpt_ar: string;
  meta_title: string;
  meta_description: string;
  meta_keywords: string;
  tags: string;
  cover_image: string;
}

interface SEOCheckerProps {
  formData: BlogFormData;
  onUpdateFormData: (updates: Partial<BlogFormData>) => void;
  t: (en: string, ar: string, fr?: string) => string;
}

// ---------------------------------------------------------------------------
// AI SEO Engine - Lightweight rule-based AI for SEO analysis
// ---------------------------------------------------------------------------

class SEOAnalyzer {
  private formData: BlogFormData;

  constructor(formData: BlogFormData) {
    this.formData = formData;
  }

  // Count words in text
  private countWords(text: string): number {
    return text.trim().split(/\s+/).filter(Boolean).length;
  }

  // Extract headings from markdown content
  private extractHeadings(content: string): { level: number; text: string }[] {
    const headingRegex = /^(#{1,6})\s+(.+)$/gm;
    const headings: { level: number; text: string }[] = [];
    let match;
    while ((match = headingRegex.exec(content)) !== null) {
      headings.push({ level: match[1].length, text: match[2] });
    }
    return headings;
  }

  // Extract images from markdown content
  private extractImages(content: string): { alt: string; src: string }[] {
    const imageRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
    const images: { alt: string; src: string }[] = [];
    let match;
    while ((match = imageRegex.exec(content)) !== null) {
      images.push({ alt: match[1], src: match[2] });
    }
    return images;
  }

  // Get keywords from meta_keywords and tags
  private getKeywords(): string[] {
    const keywords = [
      ...this.formData.meta_keywords.split(',').map(k => k.trim().toLowerCase()),
      ...this.formData.tags.split(',').map(k => k.trim().toLowerCase()),
    ].filter(Boolean);
    return [...new Set(keywords)];
  }

  // Check keyword density in content
  private checkKeywordUsage(content: string, keywords: string[]): { found: string[]; missing: string[]; density: number } {
    const contentLower = content.toLowerCase();
    const words = this.countWords(content);
    const found: string[] = [];
    const missing: string[] = [];
    let keywordCount = 0;

    keywords.forEach(keyword => {
      const regex = new RegExp(keyword, 'gi');
      const matches = contentLower.match(regex);
      if (matches && matches.length > 0) {
        found.push(keyword);
        keywordCount += matches.length;
      } else {
        missing.push(keyword);
      }
    });

    const density = words > 0 ? (keywordCount / words) * 100 : 0;
    return { found, missing, density };
  }

  // Analyze the blog post
  analyze(): SEOAnalysis {
    const checks: SEOCheckResult[] = [];

    // 1. Title SEO Check
    const metaTitleLength = (this.formData.meta_title || this.formData.title_en).length;

    if (metaTitleLength >= 50 && metaTitleLength <= 60) {
      checks.push({
        id: 'title',
        label: 'Title Length',
        labelAr: 'طول العنوان',
        labelFr: 'Longueur du titre',
        status: 'good',
        message: `Title is ${metaTitleLength} characters - optimal for SEO (50-60 chars)`,
        messageAr: `العنوان ${metaTitleLength} حرف - مثالي لتحسين محركات البحث (50-60 حرف)`,
        messageFr: `Le titre fait ${metaTitleLength} caractères - optimal pour le SEO (50-60 car.)`,
        score: 15,
        maxScore: 15,
        icon: <Type className="h-4 w-4" />,
      });
    } else if (metaTitleLength >= 30 && metaTitleLength <= 70) {
      checks.push({
        id: 'title',
        label: 'Title Length',
        labelAr: 'طول العنوان',
        labelFr: 'Longueur du titre',
        status: 'warning',
        message: `Title is ${metaTitleLength} characters - acceptable but aim for 50-60 chars`,
        messageAr: `العنوان ${metaTitleLength} حرف - مقبول لكن حاول الوصول إلى 50-60 حرف`,
        messageFr: `Le titre fait ${metaTitleLength} caractères - acceptable mais visez 50-60 car.`,
        score: 10,
        maxScore: 15,
        icon: <Type className="h-4 w-4" />,
      });
    } else {
      checks.push({
        id: 'title',
        label: 'Title Length',
        labelAr: 'طول العنوان',
        labelFr: 'Longueur du titre',
        status: 'error',
        message: metaTitleLength < 30
          ? `Title is too short (${metaTitleLength} chars) - aim for 50-60 characters`
          : `Title is too long (${metaTitleLength} chars) - keep under 60 characters`,
        messageAr: metaTitleLength < 30
          ? `العنوان قصير جداً (${metaTitleLength} حرف) - حاول الوصول إلى 50-60 حرف`
          : `العنوان طويل جداً (${metaTitleLength} حرف) - اجعله أقل من 60 حرف`,
        messageFr: metaTitleLength < 30
          ? `Le titre est trop court (${metaTitleLength} car.) - visez 50-60 caractères`
          : `Le titre est trop long (${metaTitleLength} car.) - gardez moins de 60 caractères`,
        score: 0,
        maxScore: 15,
        icon: <Type className="h-4 w-4" />,
      });
    }

    // 2. Meta Description Check
    const metaDescLength = this.formData.meta_description.length || this.formData.excerpt_en.length;

    if (metaDescLength >= 150 && metaDescLength <= 160) {
      checks.push({
        id: 'meta_desc',
        label: 'Meta Description',
        labelAr: 'وصف الميتا',
        labelFr: 'Méta-description',
        status: 'good',
        message: `Meta description is ${metaDescLength} characters - perfect length`,
        messageAr: `وصف الميتا ${metaDescLength} حرف - طول مثالي`,
        messageFr: `La méta-description fait ${metaDescLength} caractères - longueur parfaite`,
        score: 15,
        maxScore: 15,
        icon: <FileText className="h-4 w-4" />,
      });
    } else if (metaDescLength >= 120 && metaDescLength <= 180) {
      checks.push({
        id: 'meta_desc',
        label: 'Meta Description',
        labelAr: 'وصف الميتا',
        labelFr: 'Méta-description',
        status: 'warning',
        message: `Meta description is ${metaDescLength} characters - aim for 150-160 chars`,
        messageAr: `وصف الميتا ${metaDescLength} حرف - حاول الوصول إلى 150-160 حرف`,
        messageFr: `La méta-description fait ${metaDescLength} caractères - visez 150-160 car.`,
        score: 10,
        maxScore: 15,
        icon: <FileText className="h-4 w-4" />,
      });
    } else {
      checks.push({
        id: 'meta_desc',
        label: 'Meta Description',
        labelAr: 'وصف الميتا',
        labelFr: 'Méta-description',
        status: 'error',
        message: metaDescLength === 0
          ? 'Missing meta description - add one for better SEO'
          : metaDescLength < 120
            ? `Meta description is too short (${metaDescLength} chars)`
            : `Meta description is too long (${metaDescLength} chars)`,
        messageAr: metaDescLength === 0
          ? 'وصف الميتا مفقود - أضف واحداً لتحسين SEO'
          : metaDescLength < 120
            ? `وصف الميتا قصير جداً (${metaDescLength} حرف)`
            : `وصف الميتا طويل جداً (${metaDescLength} حرف)`,
        messageFr: metaDescLength === 0
          ? 'Méta-description manquante - ajoutez-en une pour un meilleur SEO'
          : metaDescLength < 120
            ? `Méta-description trop courte (${metaDescLength} car.)`
            : `Méta-description trop longue (${metaDescLength} car.)`,
        score: 0,
        maxScore: 15,
        icon: <FileText className="h-4 w-4" />,
      });
    }

    // 3. Keyword Usage Check
    const keywords = this.getKeywords();
    const keywordUsage = this.checkKeywordUsage(this.formData.content_en, keywords);

    if (keywords.length === 0) {
      checks.push({
        id: 'keywords',
        label: 'Keyword Usage',
        labelAr: 'استخدام الكلمات المفتاحية',
        labelFr: 'Utilisation des mots-clés',
        status: 'error',
        message: 'No keywords defined - add meta keywords or tags',
        messageAr: 'لا توجد كلمات مفتاحية - أضف كلمات ميتا أو وسوم',
        messageFr: 'Aucun mot-clé défini - ajoutez des méta mots-clés ou des tags',
        score: 0,
        maxScore: 20,
        icon: <Tags className="h-4 w-4" />,
      });
    } else if (keywordUsage.found.length === keywords.length && keywordUsage.density >= 1 && keywordUsage.density <= 3) {
      checks.push({
        id: 'keywords',
        label: 'Keyword Usage',
        labelAr: 'استخدام الكلمات المفتاحية',
        labelFr: 'Utilisation des mots-clés',
        status: 'good',
        message: `All ${keywords.length} keywords found with ${keywordUsage.density.toFixed(1)}% density`,
        messageAr: `تم العثور على جميع ${keywords.length} كلمات مفتاحية بكثافة ${keywordUsage.density.toFixed(1)}%`,
        messageFr: `Les ${keywords.length} mots-clés trouvés avec une densité de ${keywordUsage.density.toFixed(1)}%`,
        score: 20,
        maxScore: 20,
        icon: <Tags className="h-4 w-4" />,
      });
    } else if (keywordUsage.found.length > 0) {
      checks.push({
        id: 'keywords',
        label: 'Keyword Usage',
        labelAr: 'استخدام الكلمات المفتاحية',
        labelFr: 'Utilisation des mots-clés',
        status: 'warning',
        message: `${keywordUsage.found.length}/${keywords.length} keywords found. Missing: ${keywordUsage.missing.slice(0, 3).join(', ')}`,
        messageAr: `${keywordUsage.found.length}/${keywords.length} كلمات مفتاحية موجودة. مفقود: ${keywordUsage.missing.slice(0, 3).join('، ')}`,
        messageFr: `${keywordUsage.found.length}/${keywords.length} mots-clés trouvés. Manquants : ${keywordUsage.missing.slice(0, 3).join(', ')}`,
        score: 10,
        maxScore: 20,
        icon: <Tags className="h-4 w-4" />,
      });
    } else {
      checks.push({
        id: 'keywords',
        label: 'Keyword Usage',
        labelAr: 'استخدام الكلمات المفتاحية',
        labelFr: 'Utilisation des mots-clés',
        status: 'error',
        message: 'No keywords found in content - add your target keywords naturally',
        messageAr: 'لا توجد كلمات مفتاحية في المحتوى - أضف كلماتك المستهدفة بشكل طبيعي',
        messageFr: 'Aucun mot-clé trouvé dans le contenu - ajoutez vos mots-clés cibles naturellement',
        score: 0,
        maxScore: 20,
        icon: <Tags className="h-4 w-4" />,
      });
    }

    // 4. Content Length Check
    const wordCount = this.countWords(this.formData.content_en);

    if (wordCount >= 1500) {
      checks.push({
        id: 'content_length',
        label: 'Content Length',
        labelAr: 'طول المحتوى',
        labelFr: 'Longueur du contenu',
        status: 'good',
        message: `${wordCount} words - excellent length for SEO`,
        messageAr: `${wordCount} كلمة - طول ممتاز لتحسين محركات البحث`,
        messageFr: `${wordCount} mots - longueur excellente pour le SEO`,
        score: 20,
        maxScore: 20,
        icon: <Ruler className="h-4 w-4" />,
      });
    } else if (wordCount >= 800) {
      checks.push({
        id: 'content_length',
        label: 'Content Length',
        labelAr: 'طول المحتوى',
        labelFr: 'Longueur du contenu',
        status: 'warning',
        message: `${wordCount} words - good, but 1500+ words perform better`,
        messageAr: `${wordCount} كلمة - جيد، لكن 1500+ كلمة أفضل`,
        messageFr: `${wordCount} mots - bien, mais 1500+ mots performent mieux`,
        score: 12,
        maxScore: 20,
        icon: <Ruler className="h-4 w-4" />,
      });
    } else if (wordCount >= 300) {
      checks.push({
        id: 'content_length',
        label: 'Content Length',
        labelAr: 'طول المحتوى',
        labelFr: 'Longueur du contenu',
        status: 'warning',
        message: `${wordCount} words - minimum viable, aim for 800+ words`,
        messageAr: `${wordCount} كلمة - الحد الأدنى، حاول الوصول إلى 800+ كلمة`,
        messageFr: `${wordCount} mots - minimum viable, visez 800+ mots`,
        score: 6,
        maxScore: 20,
        icon: <Ruler className="h-4 w-4" />,
      });
    } else {
      checks.push({
        id: 'content_length',
        label: 'Content Length',
        labelAr: 'طول المحتوى',
        labelFr: 'Longueur du contenu',
        status: 'error',
        message: `Only ${wordCount} words - add more content (300+ minimum)`,
        messageAr: `فقط ${wordCount} كلمة - أضف المزيد من المحتوى (300+ كحد أدنى)`,
        messageFr: `Seulement ${wordCount} mots - ajoutez plus de contenu (300+ minimum)`,
        score: 0,
        maxScore: 20,
        icon: <Ruler className="h-4 w-4" />,
      });
    }

    // 5. Heading Structure Check
    const headings = this.extractHeadings(this.formData.content_en);
    const h2Count = headings.filter(h => h.level === 2).length;
    const h3Count = headings.filter(h => h.level === 3).length;

    if (h2Count >= 2 && headings.length >= 3) {
      checks.push({
        id: 'headings',
        label: 'Heading Structure',
        labelAr: 'هيكل العناوين',
        labelFr: 'Structure des titres',
        status: 'good',
        message: `Good structure: ${h2Count} H2s, ${h3Count} H3s - well organized`,
        messageAr: `هيكل جيد: ${h2Count} H2، ${h3Count} H3 - منظم جيداً`,
        messageFr: `Bonne structure : ${h2Count} H2, ${h3Count} H3 - bien organisé`,
        score: 15,
        maxScore: 15,
        icon: <Heading className="h-4 w-4" />,
      });
    } else if (headings.length >= 1) {
      checks.push({
        id: 'headings',
        label: 'Heading Structure',
        labelAr: 'هيكل العناوين',
        labelFr: 'Structure des titres',
        status: 'warning',
        message: `${headings.length} headings found - add more H2/H3 for better structure`,
        messageAr: `تم العثور على ${headings.length} عناوين - أضف المزيد من H2/H3 لهيكل أفضل`,
        messageFr: `${headings.length} titres trouvés - ajoutez plus de H2/H3 pour une meilleure structure`,
        score: 8,
        maxScore: 15,
        icon: <Heading className="h-4 w-4" />,
      });
    } else {
      checks.push({
        id: 'headings',
        label: 'Heading Structure',
        labelAr: 'هيكل العناوين',
        labelFr: 'Structure des titres',
        status: 'error',
        message: 'No headings found - use ## and ### for structure',
        messageAr: 'لا توجد عناوين - استخدم ## و ### للتنظيم',
        messageFr: 'Aucun titre trouvé - utilisez ## et ### pour la structure',
        score: 0,
        maxScore: 15,
        icon: <Heading className="h-4 w-4" />,
      });
    }

    // 6. Image Alt Text Check
    const images = this.extractImages(this.formData.content_en);
    const imagesWithAlt = images.filter(img => img.alt.trim().length > 0);
    const hasCoverImage = this.formData.cover_image.trim().length > 0;

    if (images.length === 0 && !hasCoverImage) {
      checks.push({
        id: 'images',
        label: 'Image Alt Texts',
        labelAr: 'نصوص Alt للصور',
        labelFr: 'Textes alt des images',
        status: 'warning',
        message: 'No images found - add images to improve engagement',
        messageAr: 'لا توجد صور - أضف صوراً لتحسين التفاعل',
        messageFr: 'Aucune image trouvée - ajoutez des images pour améliorer l\'engagement',
        score: 8,
        maxScore: 15,
        icon: <Image className="h-4 w-4" />,
      });
    } else if (images.length > 0 && imagesWithAlt.length === images.length) {
      checks.push({
        id: 'images',
        label: 'Image Alt Texts',
        labelAr: 'نصوص Alt للصور',
        labelFr: 'Textes alt des images',
        status: 'good',
        message: `All ${images.length} images have alt text - excellent!`,
        messageAr: `جميع ${images.length} صور لها نص alt - ممتاز!`,
        messageFr: `Les ${images.length} images ont un texte alt - excellent !`,
        score: 15,
        maxScore: 15,
        icon: <Image className="h-4 w-4" />,
      });
    } else if (images.length > 0) {
      checks.push({
        id: 'images',
        label: 'Image Alt Texts',
        labelAr: 'نصوص Alt للصور',
        labelFr: 'Textes alt des images',
        status: 'warning',
        message: `${imagesWithAlt.length}/${images.length} images have alt text - add alt to all`,
        messageAr: `${imagesWithAlt.length}/${images.length} صور لها نص alt - أضف alt لجميعها`,
        messageFr: `${imagesWithAlt.length}/${images.length} images ont un texte alt - ajoutez le alt à toutes`,
        score: 8,
        maxScore: 15,
        icon: <Image className="h-4 w-4" />,
      });
    } else {
      checks.push({
        id: 'images',
        label: 'Image Alt Texts',
        labelAr: 'نصوص Alt للصور',
        labelFr: 'Textes alt des images',
        status: 'good',
        message: 'Cover image set - consider adding more images in content',
        messageAr: 'صورة الغلاف موجودة - فكر في إضافة المزيد من الصور في المحتوى',
        messageFr: 'Image de couverture définie - envisagez d\'ajouter plus d\'images dans le contenu',
        score: 12,
        maxScore: 15,
        icon: <Image className="h-4 w-4" />,
      });
    }

    // Calculate total score
    const totalScore = checks.reduce((sum, check) => sum + check.score, 0);
    const maxScore = checks.reduce((sum, check) => sum + check.maxScore, 0);
    const normalizedScore = Math.round((totalScore / maxScore) * 100);

    return {
      score: normalizedScore,
      checks,
    };
  }
}

// ---------------------------------------------------------------------------
// AI Content Assistant
// ---------------------------------------------------------------------------

interface AIAssistantProps {
  formData: BlogFormData;
  onApplySuggestion: (field: keyof BlogFormData, value: string) => void;
  t: (en: string, ar: string, fr?: string) => string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type SuggestionType = 'title' | 'meta_description' | 'excerpt' | 'content_outline' | 'improve_seo';

function AIAssistantDialog({ formData, onApplySuggestion, t, open, onOpenChange }: AIAssistantProps) {
  const [suggestionType, setSuggestionType] = useState<SuggestionType>('title');
  const [generating, setGenerating] = useState(false);
  const [suggestion, setSuggestion] = useState('');
  const [copied, setCopied] = useState(false);

  // AI-powered suggestion generation (rule-based for lightweight implementation)
  const generateSuggestion = async () => {
    setGenerating(true);
    setSuggestion('');
    setCopied(false);

    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1200));

    const keywords = [
      ...formData.meta_keywords.split(','),
      ...formData.tags.split(','),
    ].map(k => k.trim()).filter(Boolean);

    const mainKeyword = keywords[0] || 'Morocco travel';
    const title = formData.title_en || 'Untitled Blog Post';
    const content = formData.content_en;

    let result = '';

    switch (suggestionType) {
      case 'title':
        result = generateTitleSuggestions(title, mainKeyword);
        break;
      case 'meta_description':
        result = generateMetaDescription(title, formData.excerpt_en, mainKeyword);
        break;
      case 'excerpt':
        result = generateExcerpt(title, content, mainKeyword);
        break;
      case 'content_outline':
        result = generateContentOutline(title, keywords);
        break;
      case 'improve_seo':
        result = generateSEOImprovements(formData);
        break;
    }

    setSuggestion(result);
    setGenerating(false);
  };

  const handleApply = () => {
    if (suggestionType === 'title') {
      // Get the first suggestion
      const firstLine = suggestion.split('\n')[0]?.replace(/^\d+\.\s*/, '').trim() || '';
      onApplySuggestion('meta_title', firstLine);
    } else if (suggestionType === 'meta_description') {
      onApplySuggestion('meta_description', suggestion.trim());
    } else if (suggestionType === 'excerpt') {
      onApplySuggestion('excerpt_en', suggestion.trim());
    }
    onOpenChange(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(suggestion);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" style={{ color: '#FF5533' }} />
            {t('AI SEO Assistant', 'مساعد SEO الذكي', 'Assistant SEO IA')}
          </DialogTitle>
          <DialogDescription>
            {t(
              'Get AI-powered suggestions to improve your blog post SEO.',
              'احصل على اقتراحات مدعومة بالذكاء الاصطناعي لتحسين SEO لمقالك.',
              'Obtenez des suggestions alimentées par l\'IA pour améliorer le SEO de votre article.'
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="grid gap-2">
            <Label>{t('What do you need help with?', 'ما الذي تحتاج المساعدة فيه؟', 'De quoi avez-vous besoin ?')}</Label>
            <Select value={suggestionType} onValueChange={(val: SuggestionType) => setSuggestionType(val)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="title">{t('SEO Title Suggestions', 'اقتراحات عنوان SEO', 'Suggestions de titre SEO')}</SelectItem>
                <SelectItem value="meta_description">{t('Meta Description', 'وصف الميتا', 'Méta-description')}</SelectItem>
                <SelectItem value="excerpt">{t('Blog Excerpt', 'مقتطف المدونة', 'Extrait du blog')}</SelectItem>
                <SelectItem value="content_outline">{t('Content Outline', 'مخطط المحتوى', 'Plan du contenu')}</SelectItem>
                <SelectItem value="improve_seo">{t('SEO Improvement Tips', 'نصائح تحسين SEO', 'Conseils d\'amélioration SEO')}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={generateSuggestion}
            disabled={generating}
            className="w-full gap-2"
            style={{ backgroundColor: '#FF5533', color: '#FFFFFF' }}
          >
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {t('Generating...', 'جارٍ الإنشاء...', 'Génération en cours...')}
              </>
            ) : (
              <>
                <Wand2 className="h-4 w-4" />
                {t('Generate Suggestion', 'إنشاء اقتراح', 'Générer une suggestion')}
              </>
            )}
          </Button>

          {suggestion && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>{t('AI Suggestion', 'اقتراح الذكاء الاصطناعي', 'Suggestion IA')}</Label>
                <Button variant="ghost" size="sm" onClick={handleCopy} className="gap-1">
                  {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copied ? t('Copied', 'تم النسخ', 'Copié') : t('Copy', 'نسخ', 'Copier')}
                </Button>
              </div>
              <Textarea
                value={suggestion}
                readOnly
                rows={8}
                className="font-mono text-sm"
                style={{ backgroundColor: '#F9FAFB' }}
              />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('Close', 'إغلاق', 'Fermer')}
          </Button>
          {suggestion && (suggestionType === 'title' || suggestionType === 'meta_description' || suggestionType === 'excerpt') && (
            <Button
              onClick={handleApply}
              style={{ backgroundColor: '#10B981', color: '#FFFFFF' }}
            >
              {t('Apply Suggestion', 'تطبيق الاقتراح', 'Appliquer la suggestion')}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// AI Helper Functions
function generateTitleSuggestions(_currentTitle: string, keyword: string): string {
  const patterns = [
    `${keyword}: The Ultimate Guide for 2024`,
    `Top 10 ${keyword} Tips You Need to Know`,
    `How to Master ${keyword}: A Complete Guide`,
    `${keyword} - Everything You Need to Know`,
    `The Best ${keyword} Secrets Revealed`,
  ];

  return patterns.map((p, i) => `${i + 1}. ${p}`).join('\n');
}

function generateMetaDescription(title: string, excerpt: string, keyword: string): string {
  if (excerpt && excerpt.length > 50) {
    // Improve existing excerpt
    const truncated = excerpt.slice(0, 130);
    return `${truncated}... Discover more about ${keyword} in this comprehensive guide.`;
  }

  return `Explore ${title.toLowerCase()}. Get expert insights, tips, and recommendations for ${keyword}. Plan your perfect experience today!`;
}

function generateExcerpt(title: string, content: string, keyword: string): string {
  if (content.length > 100) {
    // Extract first meaningful paragraph
    const paragraphs = content.split('\n').filter(p => p.trim().length > 50);
    if (paragraphs.length > 0) {
      return paragraphs[0].slice(0, 200) + '...';
    }
  }

  return `Discover everything you need to know about ${title.toLowerCase()}. This comprehensive guide covers ${keyword}, expert tips, and insider recommendations for an unforgettable experience.`;
}

function generateContentOutline(title: string, keywords: string[]): string {
  const outline = [
    '## Introduction',
    `- Hook: Why ${title.toLowerCase()} matters`,
    '- Brief overview of what readers will learn',
    '',
    '## What You Need to Know',
    `- Key information about ${keywords[0] || 'the topic'}`,
    '- Important facts and figures',
    '- Common misconceptions',
    '',
    '## Step-by-Step Guide',
    '- Step 1: Getting started',
    '- Step 2: Planning your approach',
    '- Step 3: Taking action',
    '- Step 4: Tips for success',
    '',
    '## Expert Tips and Recommendations',
    '- Insider advice',
    '- Best practices',
    '- What to avoid',
    '',
    '## Frequently Asked Questions',
    '- Q1: Common question about the topic',
    '- Q2: Another common question',
    '- Q3: Additional question',
    '',
    '## Conclusion',
    '- Summary of key points',
    '- Call to action',
  ];

  return outline.join('\n');
}

function generateSEOImprovements(formData: BlogFormData): string {
  const tips: string[] = [];

  const titleLength = (formData.meta_title || formData.title_en).length;
  if (titleLength < 50 || titleLength > 60) {
    tips.push(`- Title: Adjust to 50-60 characters (currently ${titleLength})`);
  }

  const metaDescLength = formData.meta_description.length;
  if (metaDescLength < 150 || metaDescLength > 160) {
    tips.push(`- Meta Description: Aim for 150-160 characters (currently ${metaDescLength})`);
  }

  const wordCount = formData.content_en.trim().split(/\s+/).filter(Boolean).length;
  if (wordCount < 800) {
    tips.push(`- Content: Add more content (${wordCount} words, aim for 800+)`);
  }

  const keywords = [...formData.meta_keywords.split(','), ...formData.tags.split(',')].filter(k => k.trim());
  if (keywords.length < 3) {
    tips.push('- Keywords: Add at least 3-5 relevant keywords');
  }

  if (!formData.cover_image) {
    tips.push('- Images: Add a cover image for better engagement');
  }

  const headingCount = (formData.content_en.match(/^#{1,6}\s/gm) || []).length;
  if (headingCount < 3) {
    tips.push('- Structure: Add more headings (H2, H3) to organize content');
  }

  if (tips.length === 0) {
    tips.push('Great job! Your post is well-optimized for SEO.');
    tips.push('');
    tips.push('Additional recommendations:');
    tips.push('- Add internal links to other blog posts');
    tips.push('- Include external links to authoritative sources');
    tips.push('- Update content regularly to keep it fresh');
  }

  return `## SEO Improvement Recommendations\n\n${tips.join('\n')}`;
}

// ---------------------------------------------------------------------------
// Main SEO Checker Component
// ---------------------------------------------------------------------------

export function SEOChecker({ formData, onUpdateFormData, t }: SEOCheckerProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [aiDialogOpen, setAiDialogOpen] = useState(false);

  // Analyze SEO whenever form data changes
  const analysis = useMemo(() => {
    const analyzer = new SEOAnalyzer(formData);
    return analyzer.analyze();
  }, [formData]);

  // Get score color
  const getScoreColor = (score: number) => {
    if (score >= 80) return '#10B981'; // Green
    if (score >= 50) return '#F59E0B'; // Amber
    return '#EF4444'; // Red
  };

  // Get score label
  const getScoreLabel = (score: number) => {
    if (score >= 80) return { en: 'Excellent', ar: 'ممتاز', fr: 'Excellent' };
    if (score >= 60) return { en: 'Good', ar: 'جيد', fr: 'Bon' };
    if (score >= 40) return { en: 'Needs Work', ar: 'يحتاج تحسين', fr: 'À améliorer' };
    return { en: 'Poor', ar: 'ضعيف', fr: 'Faible' };
  };

  const scoreLabel = getScoreLabel(analysis.score);

  const handleApplySuggestion = (field: keyof BlogFormData, value: string) => {
    onUpdateFormData({ [field]: value });
  };

  return (
    <div
      className="rounded-lg overflow-hidden"
      style={{ border: '1px solid #E5E7EB', backgroundColor: '#FFFFFF' }}
    >
      {/* Header */}
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <div
            className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors"
            style={{ borderBottom: isOpen ? '1px solid #E5E7EB' : 'none' }}
          >
            <div className="flex items-center gap-3">
              <div
                className="flex items-center justify-center w-10 h-10 rounded-full"
                style={{ backgroundColor: `${getScoreColor(analysis.score)}15` }}
              >
                <Sparkles className="h-5 w-5" style={{ color: getScoreColor(analysis.score) }} />
              </div>
              <div>
                <h3 className="font-semibold text-sm" style={{ color: '#111827' }}>
                  {t('AI SEO Checker', 'فاحص SEO الذكي', 'Vérificateur SEO IA')}
                </h3>
                <p className="text-xs" style={{ color: '#6B7280' }}>
                  {t('Real-time SEO analysis', 'تحليل SEO في الوقت الفعلي', 'Analyse SEO en temps réel')}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="flex items-center gap-2">
                  <span
                    className="text-2xl font-bold"
                    style={{ color: getScoreColor(analysis.score) }}
                  >
                    {analysis.score}
                  </span>
                  <span className="text-sm" style={{ color: '#6B7280' }}>/100</span>
                </div>
                <Badge
                  variant="outline"
                  className="text-xs"
                  style={{
                    borderColor: getScoreColor(analysis.score),
                    color: getScoreColor(analysis.score),
                  }}
                >
                  {t(scoreLabel.en, scoreLabel.ar, scoreLabel.fr)}
                </Badge>
              </div>
              {isOpen ? (
                <ChevronUp className="h-5 w-5" style={{ color: '#6B7280' }} />
              ) : (
                <ChevronDown className="h-5 w-5" style={{ color: '#6B7280' }} />
              )}
            </div>
          </div>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="p-4 space-y-4">
            {/* Score Progress Bar */}
            <div className="space-y-2">
              <Progress
                value={analysis.score}
                className="h-2"
                style={
                  {
                    '--progress-color': getScoreColor(analysis.score),
                    backgroundColor: '#E5E7EB',
                  } as React.CSSProperties
                }
              />
            </div>

            {/* AI Assistant Button */}
            <Button
              onClick={() => setAiDialogOpen(true)}
              variant="outline"
              className="w-full gap-2"
              style={{ borderColor: '#FF5533', color: '#FF5533' }}
            >
              <Wand2 className="h-4 w-4" />
              {t('AI Assistant - Get Suggestions', 'المساعد الذكي - احصل على اقتراحات', 'Assistant IA - Obtenir des suggestions')}
            </Button>

            {/* Check Results */}
            <div className="space-y-2">
              {analysis.checks.map((check) => (
                <div
                  key={check.id}
                  className="flex items-start gap-3 p-3 rounded-lg"
                  style={{
                    backgroundColor:
                      check.status === 'good'
                        ? '#F0FDF4'
                        : check.status === 'warning'
                        ? '#FFFBEB'
                        : '#FEF2F2',
                  }}
                >
                  <div className="mt-0.5">
                    {check.status === 'good' ? (
                      <CheckCircle className="h-5 w-5" style={{ color: '#10B981' }} />
                    ) : check.status === 'warning' ? (
                      <AlertCircle className="h-5 w-5" style={{ color: '#F59E0B' }} />
                    ) : (
                      <XCircle className="h-5 w-5" style={{ color: '#EF4444' }} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="p-1 rounded"
                        style={{ backgroundColor: '#FFFFFF', color: '#6B7280' }}
                      >
                        {check.icon}
                      </span>
                      <span className="font-medium text-sm" style={{ color: '#111827' }}>
                        {t(check.label, check.labelAr, check.labelFr)}
                      </span>
                      <Badge
                        variant="outline"
                        className="text-xs ml-auto"
                        style={{
                          borderColor:
                            check.status === 'good'
                              ? '#10B981'
                              : check.status === 'warning'
                              ? '#F59E0B'
                              : '#EF4444',
                          color:
                            check.status === 'good'
                              ? '#10B981'
                              : check.status === 'warning'
                              ? '#F59E0B'
                              : '#EF4444',
                        }}
                      >
                        {check.score}/{check.maxScore}
                      </Badge>
                    </div>
                    <p className="text-xs mt-1" style={{ color: '#6B7280' }}>
                      {t(check.message, check.messageAr, check.messageFr)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Tips */}
            <div
              className="p-3 rounded-lg"
              style={{ backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE' }}
            >
              <p className="text-xs font-medium" style={{ color: '#1E40AF' }}>
                {t('Quick Tip:', 'نصيحة سريعة:', 'Astuce rapide :')}
              </p>
              <p className="text-xs mt-1" style={{ color: '#1E40AF' }}>
                {analysis.score < 50
                  ? t(
                      'Focus on adding a proper meta description and using your target keywords in the content.',
                      'ركز على إضافة وصف ميتا مناسب واستخدام كلماتك المفتاحية المستهدفة في المحتوى.',
                      'Concentrez-vous sur l\'ajout d\'une méta-description appropriée et l\'utilisation de vos mots-clés cibles dans le contenu.'
                    )
                  : analysis.score < 80
                  ? t(
                      'Good progress! Add more headings and ensure all images have alt text.',
                      'تقدم جيد! أضف المزيد من العناوين وتأكد من أن جميع الصور لها نص alt.',
                      'Bon progrès ! Ajoutez plus de titres et assurez-vous que toutes les images ont un texte alt.'
                    )
                  : t(
                      'Excellent SEO! Consider adding internal links and keeping content fresh.',
                      'SEO ممتاز! فكر في إضافة روابط داخلية وتحديث المحتوى بانتظام.',
                      'Excellent SEO ! Envisagez d\'ajouter des liens internes et de maintenir le contenu à jour.'
                    )}
              </p>
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* AI Assistant Dialog */}
      <AIAssistantDialog
        formData={formData}
        onApplySuggestion={handleApplySuggestion}
        t={t}
        open={aiDialogOpen}
        onOpenChange={setAiDialogOpen}
      />
    </div>
  );
}

export default SEOChecker;
