import { createContext } from "react";
import { useSelector } from "react-redux";
import { AbilityBuilder, createMongoAbility } from "@casl/ability";
import { createContextualCan } from "@casl/react";

export const AbilityContext = createContext();

export const Can = createContextualCan(AbilityContext.Consumer);

const buildAbility = (user) => {
    const { can, build } = new AbilityBuilder(createMongoAbility);

    if (user && user.role && user.role.permissions) {
        user.role.permissions.forEach((permission) => {
            can(permission, "all");
        });
    }

    return build();
};

const AbilityProvider = ({ children }) => {
    const { user } = useSelector((state) => state.auth);

    const ability = buildAbility(user);

    return (
        <AbilityContext.Provider value={ability}>
            {children}
        </AbilityContext.Provider>
    );
};

export default AbilityProvider;