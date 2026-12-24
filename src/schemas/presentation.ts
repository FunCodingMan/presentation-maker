import { z } from 'zod'

 const PointSchema = z.object({
    x: z.number(),
    y: z.number(),
})

 const SizeSchema = z.object({
    width: z.number(),
    height: z.number(),
})

 const AnimationSchema = z.object({
    type: z.enum(['fade-in', 'slide-in', 'bounce']),
    duration: z.number(),
    delay: z.number(),
})

 const FilterSchema = z.object({
    blur: z.number().optional(),
    brightness: z.number().optional(),
})

 const FigureStyleSchema = z.object({
    shape: z.enum(['rectangle', 'circle', 'triangle']),
    fillColor: z.string(),
    strokeColor: z.string(),
    strokeWidth: z.number(),
})

 const TextStyleSchema = z.object({
    fontFamily: z.string(),
    fontSize: z.number(),
    fontColor: z.string(),
    fontStyle: z.array(z.enum(['bold', 'italic', 'underline', 'strikethrough'])),
})

 const TextSpanSchema = z.object({
    text: z.string(),
    style: TextStyleSchema,
})

const BaseObjectSchema = z.object({
    id: z.string(),
    position: PointSchema,
    size: SizeSchema,
    animation: AnimationSchema.optional(),
})

 const TextObjectSchema = BaseObjectSchema.extend({
    type: z.literal('text'),
    spans: z.array(TextSpanSchema),
    textLayout: z.enum(['left', 'center', 'right']),
})

 const ImageObjectSchema = BaseObjectSchema.extend({
    type: z.literal('image'),
    src: z.string(),
    filters: FilterSchema.optional(),
})

 const FigureObjectSchema = BaseObjectSchema.extend({
    type: z.literal('figure'),
    figureStyle: FigureStyleSchema,
})

 const SlideObjectSchema = z.discriminatedUnion('type', [
    TextObjectSchema,
    ImageObjectSchema,
    FigureObjectSchema,
])

 const BackgroundNoneSchema = z.object({
    type: z.literal('none'),
})

 const BackgroundColorSchema = z.object({
    type: z.literal('color'),
    color: z.string(),
})

 const BackGroundImageSchema = z.object({
    type: z.literal('image'),
    src: z.string(),
})

 const BackgroundGradientSchema = z.object({
    type: z.literal('gradient'),
    colors: z.array(z.string()).min(2),
    angle: z.number().optional(),
    gradientType: z.enum(['linear', 'radial']).optional(),
})

 const BackgroundSchema = z.discriminatedUnion('type', [
    BackgroundNoneSchema,
    BackgroundColorSchema,
    BackGroundImageSchema,
    BackgroundGradientSchema,
])

 const SlideSchema = z.object({
    id: z.string(),
    name: z.string().optional(),
    background: BackgroundSchema,
    objects: z.array(SlideObjectSchema),
})

 const PresentationSchema = z.object({
    id: z.string(),
    name: z.string().min(1, 'Название обязательно').max(200, 'Максимум 200 символов'),
    slides: z.array(SlideSchema),
    activeSlideId: z.string().optional(),
})

 type Point = z.infer<typeof PointSchema>
 type Size = z.infer<typeof SizeSchema>
 type Animation = z.infer<typeof AnimationSchema>
 type Filter = z.infer<typeof FilterSchema>
 type FigureStyle = z.infer<typeof FigureStyleSchema>
 type TextStyle = z.infer<typeof TextStyleSchema>
 type TextSpan = z.infer<typeof TextSpanSchema>
 type TextObject = z.infer<typeof TextObjectSchema>
 type ImageObject = z.infer<typeof ImageObjectSchema>
 type FigureObject = z.infer<typeof FigureObjectSchema>
 type SlideObject = z.infer<typeof SlideObjectSchema>

 type BackgroundNone = z.infer<typeof BackgroundNoneSchema>
 type BackgroundColor = z.infer<typeof BackgroundColorSchema>
 type BackGroundImage = z.infer<typeof BackGroundImageSchema>
 type BackgroundGradient = z.infer<typeof BackgroundGradientSchema>
 type Background = z.infer<typeof BackgroundSchema>

 type Slide = z.infer<typeof SlideSchema>
 type Presentation = z.infer<typeof PresentationSchema>
 type PresentationInput = z.infer<typeof PresentationSchema>

 export {
    PointSchema,
    SizeSchema,
    AnimationSchema,
    FilterSchema,
    FigureStyleSchema,
    TextStyleSchema,
    TextSpanSchema,
    BaseObjectSchema,
    TextObjectSchema,
    ImageObjectSchema,
    FigureObjectSchema,
    SlideObjectSchema,
    BackgroundNoneSchema,
    BackgroundColorSchema,
    BackGroundImageSchema,
    BackgroundGradientSchema,
    BackgroundSchema,
    SlideSchema,
    PresentationSchema
 }

 export type {
    Point,
    Size,
    Animation,
    Filter,
    FigureStyle,
    TextStyle,
    TextSpan,
    TextObject,
    ImageObject,
    FigureObject,
    SlideObject,
    BackgroundNone,
    BackgroundColor,
    BackGroundImage,
    BackgroundGradient,
    Background,
    Slide,
    Presentation,
    PresentationInput
 }