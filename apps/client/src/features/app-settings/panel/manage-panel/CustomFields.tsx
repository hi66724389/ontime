import { CustomField, CustomFieldKey } from 'ontime-types';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { IoAdd } from 'react-icons/io5';

import { deleteCustomField, editCustomField, postCustomField } from '../../../../common/api/customFields';
import Button from '../../../../common/components/buttons/Button';
import Info from '../../../../common/components/info/Info';
import AppLink from '../../../../common/components/link/app-link/AppLink';
import ExternalLink from '../../../../common/components/link/external-link/ExternalLink';
import useCustomFields from '../../../../common/hooks-query/useCustomFields';
import { customFieldsDocsUrl } from '../../../../externals';
import * as Panel from '../../panel-utils/PanelUtils';
import CustomFieldEntry from './composite/CustomFieldEntry';
import CustomFieldForm from './composite/CustomFieldForm';

type CustomFieldEntity = CustomField & { key: CustomFieldKey };

type FormState = {
  isOpen: boolean;
  field?: CustomFieldEntity;
};

export default function CustomFieldSettings() {
  const { t } = useTranslation();
  const { data, refetch } = useCustomFields();
  const [formState, setFormState] = useState<FormState>({ isOpen: false, field: undefined });

  const openNewForm = () => setFormState({ isOpen: true });
  const openEditForm = (field: CustomFieldEntity) => setFormState({ isOpen: true, field });
  const closeForm = () => setFormState({ isOpen: false, field: undefined });

  const handleSubmit = async (customField: CustomField) => {
    const editing = formState.field;
    if (editing) {
      await editCustomField(editing.key, customField);
    } else {
      await postCustomField(customField);
    }
    refetch();
    closeForm();
  };

  const handleDelete = async (key: CustomFieldKey) => {
    try {
      await deleteCustomField(key);
      refetch();
    } catch (_error) {
      /** we do not handle errors here */
    }
  };

  const entries = Object.entries(data);

  return (
    <Panel.Section>
      <Panel.Card>
        {formState.isOpen && (
          <CustomFieldForm
            onSubmit={handleSubmit}
            onCancel={closeForm}
            initialColour={formState.field?.colour}
            initialLabel={formState.field?.label}
            initialKey={formState.field?.key}
            initialType={formState.field?.type}
          />
        )}
        <Panel.SubHeader>
          {t('customFields.title')}
          <Button onClick={openNewForm}>
            {t('customFields.new')} <IoAdd />
          </Button>
        </Panel.SubHeader>
        <Panel.Divider />
        <Panel.Section>
          <Info>
            <span>{t('customFields.info1')}</span>
            <span>
              {t('customFields.info2Prefix')}
              <AppLink search='settings=automation__automations'>{t('customFields.info2Link')}</AppLink>
              {t('customFields.info2Suffix')}
            </span>
            <ExternalLink href={customFieldsDocsUrl}>{t('customFields.seeDocs')}</ExternalLink>
          </Info>
        </Panel.Section>
        <Panel.Section>
          <Panel.Table>
            <thead>
              <tr>
                <th>{t('customFields.colColour')}</th>
                <th>{t('customFields.colType')}</th>
                <th>{t('customFields.colName')}</th>
                <th>{t('customFields.colKey')}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {entries.length === 0 && (
                <Panel.TableEmpty
                  title={t('customFields.emptyTitle')}
                  description={t('customFields.emptyDesc')}
                  action={
                    <Button variant='primary' onClick={openNewForm}>
                      {t('customFields.createAction')} <IoAdd />
                    </Button>
                  }
                />
              )}
              {entries.map(([key, { colour, label, type }]) => {
                return (
                  <CustomFieldEntry
                    key={key}
                    fieldKey={key}
                    colour={colour}
                    label={label}
                    type={type}
                    onEdit={() => openEditForm({ key, colour, label, type })}
                    onDelete={handleDelete}
                  />
                );
              })}
            </tbody>
          </Panel.Table>
        </Panel.Section>
      </Panel.Card>
    </Panel.Section>
  );
}
