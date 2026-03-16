const axios = require('axios');
const cloudinary = require('cloudinary').v2;

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

class ImageService {
  constructor() {
    // You can use different APIs - here are options:
    // Option 1: OpenAI DALL-E
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
    
    // Option 2: Hugging Face (free tier available)
    this.huggingFaceToken = process.env.HUGGINGFACE_API_TOKEN;
  }

  // Method 1: Using OpenAI DALL-E 3
  async generateImageWithDALL_E(prompt) {
    try {
      const response = await this.openai.images.generate({
        model: "dall-e-3",
        prompt: prompt,
        n: 1,
        size: "1024x1024",
        quality: "standard"
      });
      
      const imageUrl = response.data[0].url;
      
      // Upload to Cloudinary for permanent storage
      const cloudinaryResult = await this.uploadToCloudinary(imageUrl, prompt);
      
      return {
        url: cloudinaryResult.secure_url,
        public_id: cloudinaryResult.public_id
      };
    } catch (error) {
      console.error('DALL-E generation error:', error);
      throw error;
    }
  }

  // Method 2: Using Hugging Face Stable Diffusion (Free alternative)
  async generateImageWithHuggingFace(prompt) {
    try {
      const response = await axios.post(
        "https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-3.5-large",
        { inputs: prompt },
        {
          headers: {
            Authorization: `Bearer ${this.huggingFaceToken}`,
            "Content-Type": "application/json",
          },
          responseType: "arraybuffer"
        }
      );

      // Convert image buffer to base64
      const imageBuffer = Buffer.from(response.data, 'binary');
      const base64Image = `data:image/jpeg;base64,${imageBuffer.toString('base64')}`;
      
      // Upload to Cloudinary
      const cloudinaryResult = await this.uploadToCloudinary(base64Image, prompt);
      
      return {
        url: cloudinaryResult.secure_url,
        public_id: cloudinaryResult.public_id
      };
    } catch (error) {
      console.error('Hugging Face generation error:', error);
      throw error;
    }
  }

  // Upload to Cloudinary
  async uploadToCloudinary(imageUrl, prompt) {
    try {
      const result = await cloudinary.uploader.upload(imageUrl, {
        folder: "travel-planner/destinations",
        public_id: `destination-${Date.now()}`,
        tags: ['ai-generated', 'destination'],
        context: { prompt: prompt }
      });
      return result;
    } catch (error) {
      console.error('Cloudinary upload error:', error);
      throw error;
    }
  }

  // Generate destination image based on trip data
  async generateDestinationImage(destination, interests = []) {
    // Create a detailed prompt for better images
    const prompt = this.buildImagePrompt(destination, interests);
    
    try {
      // Try DALL-E first, fall back to Hugging Face
      let result;
      try {
        result = await this.generateImageWithDALL_E(prompt);
      } catch (dalleError) {
        console.log('DALL-E failed, trying Hugging Face...');
        result = await this.generateImageWithHuggingFace(prompt);
      }
      
      return result;
    } catch (error) {
      console.error('All image generation methods failed:', error);
      // Return a placeholder image
      return {
        url: `https://source.unsplash.com/1600x900/?${destination.city},${destination.country}`,
        public_id: 'placeholder'
      };
    }
  }

  buildImagePrompt(destination, interests) {
    const city = destination.city || destination;
    const country = destination.country || '';
    const interestStr = interests.length > 0 ? interests.join(', ') : 'beautiful scenery';
    
    return `High quality, photorealistic image of ${city}, ${country}. 
    Focus on: ${interestStr}. 
    Travel photography style, vibrant colors, sunny day, 
    capturing the essence and famous landmarks of the location.`;
  }
}

module.exports = new ImageService();