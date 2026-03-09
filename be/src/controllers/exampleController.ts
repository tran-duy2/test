import { Request, Response } from 'express';
import { sendSuccess, sendError } from '../utils/response';

export const getExample = (req: Request, res: Response) => {
  try {
    sendSuccess(res, { message: 'This is an example endpoint' }, 'Success');
  } catch (error) {
    sendError(res, error instanceof Error ? error.message : 'Unknown error');
  }
};

export const postExample = (req: Request, res: Response) => {
  try {
    const { body } = req;
    sendSuccess(res, { received: body }, 'Data received successfully');
  } catch (error) {
    sendError(res, error instanceof Error ? error.message : 'Unknown error');
  }
};
