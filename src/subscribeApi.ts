export interface SubscribeResponse {
  success: boolean;
  message: string;
}

export async function subscribe(email: string): Promise<SubscribeResponse> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < 0.0001) {
        reject(new Error('Something went wrong. Please try again.'));
        return;
      }
      resolve({ success: true, message: `Successfully subscribed ${email}` });
    }, 800);
  });
}
