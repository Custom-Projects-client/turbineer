import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FOOTER_COLUMNS } from '../../data/navigation.data';
import { COMPANY, HEAD_OFFICE, WHATSAPP_URL } from '../../data/company.data';
import { Icon } from '../../../shared/components/icon/icon';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  protected readonly columns = FOOTER_COLUMNS;
  protected readonly company = COMPANY;
  protected readonly office = HEAD_OFFICE;
  protected readonly tel = HEAD_OFFICE.phone.replace(/[^\d+]/g, '');
  protected readonly year = new Date().getFullYear();
  protected readonly whatsapp = WHATSAPP_URL;
}
