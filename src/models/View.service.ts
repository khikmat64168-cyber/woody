import Errors, { HttpCode, Message } from '../libs/types/Errors';

// The ../libs/types/view file is not a module in some setups. Use local
// fallback types to avoid TS import errors while keeping signatures.
type View = any;
type ViewInput = any;
import ViewModel from '../schema/View.model';

class ViewService {
  private readonly viewModel;

  constructor() {
    this.viewModel = ViewModel;
  }

  public async checkViewExistence(input: ViewInput): Promise<View> {
    return this.viewModel
      .findOne({ clientId: input.clientId, viewRefId: input.viewRefId })
      .exec();
  } // member idni inputning ichidan kelayotgan memberIdga tenglashtirish kerak

  public async insertClientView(input: ViewInput): Promise<View> {
    try {
      return await this.viewModel.create(input);
    } catch (err) {
      console.log('Error, model:insertMemberView', err);
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }
  }
}

export default ViewService;
