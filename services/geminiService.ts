import { GoogleGenAI, Type } from "@google/genai";
// FIX: Import PlotOutline from the central types file.
import type { PlotOutline } from "../types";

const API_KEY = import.meta.env.VITE_API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export interface StoryIdeas {
  genres: string[];
  plots: string[];
}

// FIX: Removed OutlineAct and PlotOutline interfaces. They are now defined in types.ts to serve as a single source of truth.

export const generateStoryIdeas = async (description: string): Promise<StoryIdeas> => {
  if (!description.trim()) {
    return { genres: [], plots: [] };
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Dựa trên ý tưởng câu chuyện sau, hãy tạo ra 3 gợi ý thể loại đa dạng và 3 tóm tắt cốt truyện khác biệt. Ý tưởng là: "${description}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            genres: {
              type: Type.ARRAY,
              description: "Danh sách 3 gợi ý thể loại đa dạng.",
              items: { type: Type.STRING }
            },
            plots: {
              type: Type.ARRAY,
              description: "Danh sách 3 tóm tắt cốt truyện khác biệt dựa trên ý tưởng.",
              items: { type: Type.STRING }
            }
          },
          required: ['genres', 'plots']
        }
      }
    });

    const jsonText = response.text;
    const parsed = JSON.parse(jsonText);
    return parsed as StoryIdeas || { genres: [], plots: [] };
  } catch (error) {
    console.error("Error generating story ideas:", error);
    return { genres: ["Lỗi: Không thể tải gợi ý."], plots: ["Lỗi: Không thể tải gợi ý."] };
  }
};

export const suggestChapterTitles = async (chapterContent: string): Promise<string[]> => {
  if (!chapterContent.trim()) {
    return [];
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Phân tích nội dung chương sau và gợi ý 5 tên chương sáng tạo, phù hợp và đa dạng. Nội dung là: "${chapterContent}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            titles: {
              type: Type.ARRAY,
              items: {
                type: Type.STRING,
                description: "Một tên chương sáng tạo"
              }
            }
          }
        }
      }
    });

    const jsonText = response.text;
    const parsed = JSON.parse(jsonText);
    return parsed.titles || [];
  } catch (error) {
    console.error("Error suggesting chapter titles:", error);
    return ["Lỗi: Không thể tải gợi ý."];
  }
};


export const improveText = async (text: string): Promise<string> => {
  if (!text.trim()) {
    return "";
  }
  try {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Bạn là một biên tập viên chuyên nghiệp. Hãy xem lại đoạn văn bản sau và cải thiện nó để rõ ràng, trôi chảy và có sức ảnh hưởng hơn, đồng thời giữ nguyên giọng văn của tác giả. Sửa lại bất kỳ lỗi ngữ pháp hoặc cách diễn đạt khó xử nào. Đây là đoạn văn bản: "${text}"`,
    });
    return response.text;
  } catch (error) {
    console.error("Error improving text:", error);
    return "Lỗi: Không thể cải thiện văn bản.";
  }
};

export const continueWriting = async (context: { plot: string; outline: string; currentContent: string }): Promise<string> => {
  const { plot, outline, currentContent } = context;
  if (!plot && !currentContent) return "";
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Bạn là một trợ lý viết lách AI. Dựa trên bối cảnh câu chuyện sau, hãy viết tiếp đoạn văn tiếp theo một cách mượt mà và hấp dẫn.
      
      **Cốt truyện tổng thể:** ${plot}
      **Điểm chính trong dàn ý cho cảnh này:** ${outline}
      **Nội dung chương cho đến hiện tại:**
      ${currentContent}
      
      Hãy viết đoạn văn tiếp theo:`,
    });
    return response.text.trim();
  } catch (error) {
    console.error("Error continuing writing:", error);
    return "Lỗi: Không thể tiếp tục viết.";
  }
};

export const brainstormNextScene = async (context: { plot: string; currentContent: string }): Promise<string[]> => {
    const { plot, currentContent } = context;
    if (!plot && !currentContent) return [];
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Tôi đang bị bí ý tưởng khi viết. Dựa trên bối cảnh câu chuyện, hãy gợi ý 3 diễn biến tiếp theo ngắn gọn và khác biệt.
      
            **Cốt truyện tổng thể:** ${plot}
            **Nội dung chương cho đến hiện tại:**
            ${currentContent}
            
            Hãy đưa ra 3 ý tưởng:`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        ideas: {
                            type: Type.ARRAY,
                            description: "Danh sách 3 ý tưởng ngắn gọn cho diễn biến tiếp theo.",
                            items: { type: Type.STRING }
                        }
                    }
                }
            }
        });
        const jsonText = response.text;
        const parsed = JSON.parse(jsonText);
        return parsed.ideas || [];
    } catch (error) {
        console.error("Error brainstorming ideas:", error);
        return ["Lỗi: Không thể tải gợi ý."];
    }
};

export const checkContinuity = async (context: { plot: string; chapterContent: string }): Promise<string> => {
    const { plot, chapterContent } = context;
    if (!plot || !chapterContent) return "Không có đủ nội dung để kiểm tra.";
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Bạn là một người giám sát kịch bản tỉ mỉ. Hãy đọc nội dung chương này và so sánh nó với cốt truyện tổng thể để tìm ra bất kỳ điểm mâu thuẫn, tình tiết phi logic, hoặc các vấn đề về nhịp độ.
      
            **Cốt truyện tổng thể:** ${plot}
            **Nội dung chương cần kiểm tra:**
            ${chapterContent}
            
            Hãy đưa ra phản hồi của bạn. Nếu không tìm thấy vấn đề gì, hãy xác nhận rằng mọi thứ đều mạch lạc.`,
        });
        return response.text;
    } catch (error) {
        console.error("Error checking continuity:", error);
        return "Lỗi: Không thể thực hiện kiểm tra.";
    }
};

export const rewriteWithContinuityFeedback = async (context: { chapterContent: string; feedback: string }): Promise<string> => {
    const { chapterContent, feedback } = context;
    if (!chapterContent || !feedback) return chapterContent;
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Bạn là một biên tập viên chuyên nghiệp. Dựa trên các góp ý về tính mạch lạc dưới đây, hãy viết lại nội dung chương. Giữ lại giọng văn và các chi tiết quan trọng, chỉ thay đổi những gì cần thiết để giải quyết các vấn đề được nêu ra.

            **Góp ý về tính mạch lạc:**
            ${feedback}

            **Nội dung chương gốc cần viết lại:**
            ${chapterContent}

            **Nội dung chương đã được viết lại:**`,
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error rewriting with continuity feedback:", error);
        return `Lỗi: Không thể viết lại nội dung. ${error instanceof Error ? error.message : ''}`;
    }
};

export const generatePlotOutline = async (idea: string): Promise<PlotOutline> => {
  if (!idea.trim()) {
    return { acts: [] };
  }
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Dựa trên ý tưởng câu chuyện sau, hãy tạo ra một dàn ý chi tiết theo cấu trúc 3 hồi kinh điển. Ý tưởng là: "${idea}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            acts: {
              type: Type.ARRAY,
              description: "Một danh sách gồm 3 hồi của câu chuyện.",
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "Tiêu đề của hồi (ví dụ: Hồi I: Thiết Lập)." },
                  description: { type: Type.STRING, description: "Mô tả ngắn gọn về mục đích của hồi này." },
                  parts: {
                    type: Type.ARRAY,
                    description: "Các phần chính hoặc các cảnh quan trọng trong hồi này.",
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING, description: "Tên của phần (ví dụ: Sự Kiện Khởi Đầu)." },
                        description: { type: Type.STRING, description: "Mô tả chi tiết về những gì xảy ra trong phần này." }
                      },
                      required: ['title', 'description']
                    }
                  }
                },
                required: ['title', 'description', 'parts']
              }
            }
          },
          required: ['acts']
        }
      }
    });
    const jsonText = response.text;
    const parsed = JSON.parse(jsonText);
    return parsed as PlotOutline || { acts: [] };
  } catch (error) {
    console.error("Error generating plot outline:", error);
    return {
      acts: [{
        title: "Lỗi",
        description: "Không thể tạo dàn ý. Vui lòng thử lại.",
        parts: [{
          title: "Chi tiết lỗi",
          description: error instanceof Error ? error.message : "Đã xảy ra lỗi không xác định."
        }]
      }]
    };
  }
};


export const generateImage = async (prompt: string): Promise<string> => {
   if (!prompt.trim()) {
    return "";
  }
  try {
     const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: `Tạo một hình minh họa kịch tính, đậm chất điện ảnh và chất lượng cao cho một câu chuyện dựa trên mô tả này: ${prompt}`,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '16:9',
        },
    });

    const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
    return `data:image/jpeg;base64,${base64ImageBytes}`;
  } catch(error) {
    console.error("Error generating image:", error);
    throw new Error("Tạo ảnh thất bại.");
  }
};
