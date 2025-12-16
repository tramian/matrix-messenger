// uploadService.ts

export const uploadFile = async (file: File) => {
    const formData = new FormData();
    formData.append('myFile', file);

    try {
        // آدرس IP سرور شما و پورتی که بک‌اِند روی آن اجرا می‌شود
        const response = await fetch('http://95.215.59.180:5000/upload', {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            throw new Error('خطا در آپلود فایل');
        }

        const result = await response.json();
        console.log("آدرس فایل ذخیره شده:", result.filePath);
        return result.filePath; // این آدرس را برای نمایش عکس نیاز داریم
    } catch (error) {
        console.error("Error uploading file:", error);
        return null;
    }
};